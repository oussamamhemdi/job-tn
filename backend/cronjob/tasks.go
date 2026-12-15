package cronjob

import (
	"crypto/tls"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
	"template_rest_api/api/app/keywords"
	"template_rest_api/api/app/marchespublics"
	"template_rest_api/api/app/user"
	"template_rest_api/api/app/notification"
	"time"

	"github.com/anaskhan96/soup"
	"github.com/casbin/casbin/v2"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	//"github.com/gin-gonic/gin"
	"github.com/go-co-op/gocron"
)

type Database struct {
	DB       *gorm.DB
	Enforcer *casbin.Enforcer
}

// fetchUserIDs retrieves the user IDs from the User struct in the user package.
func fetchUserIDs() []uint {
	// Your implementation to fetch user IDs from the User struct goes here.
	// Assuming you have access to the User struct and can retrieve the IDs.
	// Here's an example of how you can fetch the user IDs:

	// Create a slice to store the user IDs
	var userIDs []uint

	// Fetch the users from the user package (assuming User struct is exported)
	users, _ := user.GetUsers(&gorm.DB{})

	// Iterate over the users and extract the user IDs
	for _, u := range users {
		userIDs = append(userIDs, u.ID)
	}

	return userIDs
}

func createConnection() (*gorm.DB, error) {
	// create database logger
	newLogger := logger.New(
		log.New(os.Stdout, "\r\n", log.LstdFlags),
		logger.Config{
			SlowThreshold: time.Second,
			Colorful:      true,
			LogLevel:      logger.Info,
		},
	)
	dsn := "host=127.0.0.1 user=postgres password=root dbname=projet_pfe port=5432 sslmode=disable"
	return gorm.Open(postgres.Open(dsn), &gorm.Config{Logger: newLogger})
}

func StartCron() {

	// Create a new scheduler
	s := gocron.NewScheduler(time.UTC)
	// Auto-migrate the schema

	// Schedule the job to run every hour
	s.Every(60).Minute().Do(func() {

		log.Println("AZERTY")

		//
		db, err := createConnection()
		if err != nil {
			log.Fatalf("failed to initialize database, got error %v", err)
		}

		db.AutoMigrate(&marchespublics.AppleOffre{})
		var counter int
		// retrieve all keywords
		var keywords []keywords.Keyword
		if result := db.Find(&keywords); result.Error != nil {
			log.Fatalf("failed to retrieve keywords from database, got error %v", result.Error)
		}

		for _, key := range keywords {
			// get_id from path
			keywordIDStr := strconv.Itoa(int(key.ID))

			// convert keyword id to int
			keyword_id, err := strconv.Atoi(keywordIDStr)
			if err != nil {
				log.Printf("invalid keyword ID %d", keyword_id)
				continue
			}

			var results []marchespublics.AppleOffre
			cookies_header := get_cookies()

			// search pages offre

			company_id := key.CompanyId

			response_body := search(key.Name, cookies_header)

			nbr_of_pages := nbr_pages(response_body)

			// loop through pages and collect infos
			for i := 1; i <= nbr_of_pages; i++ {
				data, err := get_infos(key.Name, cookies_header, strconv.Itoa(i))
				if err != nil {
					log.Printf("failed to retrieve AppleOffre data for keyword %s, got error %v", key.Name, err)
					continue
				}

				for j := range data {
					data[j].CompanyId = company_id // set the company_id field of each AppleOffre object to the company_id value from the keyword object
					if data[j].CompanyId != company_id {
						log.Printf("keyword ID %d does not match AppleOffre keyword ID", keyword_id)
						continue
					}
				}
				results = append(results, data...)
			}
			// Remove the first element from the slice
			results = results[1:]

			// Check if the keyword's company_id matches the company's company_id
			if result := db.First(&key, keyword_id); errors.Is(result.Error, gorm.ErrRecordNotFound) || key.CompanyId != company_id {
				log.Printf("keyword with ID %d not found for company with ID %d", keyword_id, company_id)

			}

			for _, offre := range results {
				// Check if the offer already exists in the database
				var count int64
				db.Model(&marchespublics.AppleOffre{}).Where("acheteur_public = ? AND objet = ? AND company_id = ?", offre.AcheteurPublic, offre.Objet, offre.CompanyId).Count(&count)
				if count > 0 {
					continue
				}
				// Create a new record for the offer in the database
				result := db.Create(&offre)
				if result.Error != nil {
					log.Printf("failed to save offer to database, got error %v", result.Error)
					continue
				}
				// Create the notification for this offer
				if err := notification.CreateNotification(offre, db); err != nil {
		log.Printf("failed to create notification for offer, got error: %v", err)
		// Handle the error as needed (e.g., continue, log the error, or perform error recovery)
	}
				// var user user.User
				// Send notification to users

				// Retrieve the user ID from the user struct
				// Notify the users about the new appels d'offres
				/*message := fmt.Sprintf("New appels d'offres:\n\n"+"Acheteur Public: %s\n"+"Date de publication: %s\n"+"Type: %s\n"+"Objet: %s\n"+"Échéance: %s\n"+"CompanyId: %d",offre.AcheteurPublic,offre.DatePub,offre.Type,offre.Objet,offre.Echeance,offre.CompanyId)
					            notification.SendEmailNotification( message)
				                log.Printf("successfully created offer in database: %v", offre)
								 // Iterate over the user IDs and send notifications
				        for _, userID := range userIDs {
				           notification := notification.Notification{
				                Message:    "Your notification message",
				                Read:       false,
				            }
					         // Create and save the new notification
						if _, err := c.NotificationDB.NewNotification(notification); err != nil {
							log.Printf("failed to send notification to user %d, got error: %v", userID, err)
						}
					} */

			}
			counter++
		}
		// Check if all keywords have been processed
		var total int64

		db.Model(&keywords).Count(&total)
		if counter == int(total) {

		}
	})

	// Start the scheduler
	go s.StartAsync()

	// Wait for the scheduler to start
	time.Sleep(10 * time.Second)

	// Keep the program running indefinitely
	fmt.Println("Scheduler started. Press CTRL+C to stop.")
	select {}
}

func get_cookies() string {

	// get link from env
	link := os.Getenv("MARCHESPUBLICS_SEARCH_LINk")

	tr := &http.Transport{
		TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
	}
	client := &http.Client{Transport: tr}

	req, err := http.NewRequest("GET", link, nil)
	if err != nil {
		log.Panic(err)
	}
	req.Header.Set("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7")
	req.Header.Set("Accept-Language", "fr,en-US;q=0.9,en;q=0.8")
	req.Header.Set("Cache-Control", "no-cache")
	req.Header.Set("Connection", "keep-alive")
	req.Header.Set("Pragma", "no-cache")
	req.Header.Set("Upgrade-Insecure-Requests", "1")
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36")

	resp, err := client.Do(req)
	if err != nil {
		log.Panic(err)
	}
	defer resp.Body.Close()

	var cookies []string

	for _, cookie := range resp.Cookies() {
		cookies = append(cookies, fmt.Sprintf("%s=%s", cookie.Name, cookie.Value))
	}

	return strings.Join(cookies, "; ")
}
func search(keyword, cookies_header string) []byte {

	// get link from env
	search_link := os.Getenv("MARCHESPUBLICS_SEARCH_LINk")
	main_link := os.Getenv("MARCHESPUBLICS_MAIN_LINk")

	tr := &http.Transport{
		TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
	}
	client := &http.Client{Transport: tr}

	params := url.Values{}
	params.Add("FormName", `search`)
	params.Add("FormAction", `search`)
	params.Add("URL_ref_ach_parent", ``)
	params.Add("URLref_mode_financement", ``)
	params.Add("URLref_type_procedure", ``)
	params.Add("URLref_lieu_execution", ``)
	params.Add("URLobjet", keyword)
	params.Add("URLref_type", ``)
	params.Add("URLref_secteur", ``)
	params.Add("URLdate_reception_offre_debut", ``)
	params.Add("URLdate_reception_offre_fin", ``)
	params.Add("image.x", `26`)
	params.Add("image.y", `3`)
	body := strings.NewReader(params.Encode())

	req, err := http.NewRequest("POST", search_link, body)
	if err != nil {
		log.Panic(err)
	}

	// set header
	req.Header.Set("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7")
	req.Header.Set("Accept-Language", "fr,en-US;q=0.9,en;q=0.8")
	req.Header.Set("Cache-Control", "no-cache")
	req.Header.Set("Connection", "keep-alive")
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	req.Header.Set("Cookie", cookies_header)
	req.Header.Set("Origin", main_link)
	req.Header.Set("Pragma", "no-cache")
	req.Header.Set("Referer", search_link)
	req.Header.Set("Upgrade-Insecure-Requests", "1")
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36")

	resp, err := client.Do(req)
	if err != nil {
		log.Panic(err)
	}
	defer resp.Body.Close()

	// receive response from Meta
	response_body, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Panic(err)
	}

	return response_body
}
func nbr_pages(body []byte) int {

	doc := soup.HTMLParse(string(body))

	table_content := doc.FindAll("table", "id", "tablecontent")[2].Find("table").FindAll("tr")

	last_row := table_content[len(table_content)-1]

	last_row_text := strings.ReplaceAll(last_row.FullText(), "\n", "")
	last_row_text = strings.ReplaceAll(last_row_text, "  ", "")

	// Vérifier si le texte contient "[" et "]"
	if regexp.MustCompile(`\[(.*?)\]`).MatchString(last_row_text) {
		// Extraire les nombres du tableau
		re := regexp.MustCompile(`\d+`)
		numbers := re.FindAllString(last_row_text, -1)

		// Trouver le nombre maximal
		var max int
		for _, n := range numbers {
			if i, err := strconv.Atoi(n); err == nil && i > max {
				max = i
			}
		}

		return max
	} else {
		return 1
	}
}

var AppleOffre marchespublics.AppleOffre

func get_infos(keyword, cookies_header, page string) ([]marchespublics.AppleOffre, error) {

	// get link from env
	search_link := os.Getenv("MARCHESPUBLICS_SEARCH_LINk")

	tr := &http.Transport{
		TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
	}
	client := &http.Client{Transport: tr}

	log.Println("http://www.marchespublics.gov.tn/onmp/appeldoffre/listappeldoffrefront.php?lang=fr&URLref_type_procedure=&URLdate_reception_offre_debut=&URLdate_reception_offre_fin=&URLref_lieu_execution=&URLobjet=" + keyword + "&URLref_mode_financement=&URLref_secteur=&URLref_type=&Formlist_Page=" + page)

	req, err := http.NewRequest("GET", "http://www.marchespublics.gov.tn/onmp/appeldoffre/listappeldoffrefront.php?lang=fr&URLref_type_procedure=&URLdate_reception_offre_debut=&URLdate_reception_offre_fin=&URLref_lieu_execution=&URLobjet="+keyword+"&URLref_mode_financement=&URLref_secteur=&URLref_type=&Formlist_Page="+page, nil)
	if err != nil {
		panic(err)
	}
	req.Header.Set("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7")
	req.Header.Set("Accept-Language", "fr,en-US;q=0.9,en;q=0.8")
	req.Header.Set("Cache-Control", "no-cache")
	req.Header.Set("Connection", "keep-alive")
	req.Header.Set("Cookie", cookies_header)
	req.Header.Set("Pragma", "no-cache")
	req.Header.Set("Referer", search_link)
	req.Header.Set("Upgrade-Insecure-Requests", "1")
	req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36")

	resp, err := client.Do(req)
	if err != nil {
		panic(err)
	}
	defer resp.Body.Close()

	// receive response from Meta
	response_body, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Panic(err)
	}

	doc := soup.HTMLParse(string(response_body))

	rows := doc.FindAll("table", "id", "tablecontent")[2].FindAll("tr")
	var result []marchespublics.AppleOffre
	for _, row := range rows[1:] {
		if len(row.FindAll("td")) > 1 {
			col := row.FindAll("td")
			offre := marchespublics.AppleOffre{
				AcheteurPublic: strings.TrimSpace(col[0].Text()),
				DatePub:        strings.TrimSpace(col[1].Text()),
				Type:           strings.TrimSpace(col[2].Text()),
				Objet:          strings.TrimSpace(col[3].Text()),
			}

			if len(col) >= 5 {
				offre.Echeance = strings.TrimSpace(col[4].Text())
			}

			result = append(result, offre)
			//content = strings.ReplaceAll(content, "", "")
			//content = strings.ReplaceAll(content,"","")
			//content = strings.ReplaceAll(content,"\n","")
			//if len(content) != 0 && content != "  " {
			//	log.Println(content)
			//	file := col.Find("a")
			//	if file.Error == nil {
			//		log.Println(file.Attrs()["href"])

			//	}

			//}
			//}
		}
	}
	return result, nil
}
