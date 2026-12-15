package marchespublics

import (
	"crypto/tls"
	"errors"
	"fmt"
	"io"

	"gorm.io/gorm"

	//"io/ioutil"
	"log"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"

	//"encoding/json"
	"template_rest_api/api/app/keywords"
	"template_rest_api/middleware"

	"github.com/anaskhan96/soup"
	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
)

type Database struct {
	DB       *gorm.DB
	Enforcer *casbin.Enforcer
}

// create new marchespublics
func (db Database) NewAppleOffre(ctx *gin.Context) {

	// init vars
	var appleoffre AppleOffre
	empty_reg, _ := regexp.Compile(os.Getenv("EMPTY_REGEX"))

	// unmarshal sent json
	if err := ctx.ShouldBindJSON(&appleoffre); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// check fields
	if empty_reg.MatchString(appleoffre.AcheteurPublic) || empty_reg.MatchString(appleoffre.DatePub) || empty_reg.MatchString(appleoffre.Type) || empty_reg.MatchString(appleoffre.Objet) || empty_reg.MatchString(appleoffre.Echeance) {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "invalid fields"})
		return
	}

	// session informations
	session := middleware.ExtractTokenValues(ctx)

	// init new marchespublic
	new_AppleOffre := AppleOffre{
		AcheteurPublic: appleoffre.AcheteurPublic,
		DatePub:        appleoffre.DatePub,
		Type:           appleoffre.Type,
		Objet:          appleoffre.Objet,
		Echeance:       appleoffre.Echeance,
		CompanyId:      session.CompanyID,
		CreatedBy:      session.UserID,
	}

	// create new apple d'offre
	if _, err := NewAppleOffre(db.DB, new_AppleOffre); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "created"})
}

// get all apples d'offres from database
func (db Database) GetAll(ctx *gin.Context) {
	// get All Apples offre
	search := ctx.Query("search")
	appleoffre, err := GetAll(search , db.DB)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, appleoffre)
}

// search offres from database
func (db Database) SearchOffre(ctx *gin.Context) {

	// init vars
	var appleoffre AppleOffre

	// unmarshal sent json
	if err := ctx.ShouldBindJSON(&appleoffre); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	//search offre
	applesoffres, err := SearchOffre(db.DB, appleoffre)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, applesoffres)
}

// delet offre from database
func (db Database) DeleteOffre(ctx *gin.Context) {

	// get id value from path
	offre_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// delete offre
	if err := DeleteOffre(db.DB, uint(offre_id)); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "deleted"})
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

func get_infos(ctx *gin.Context, keyword, cookies_header, page string) ([]AppleOffre, error) {

	// get link from env
	query := ctx.Query("search")
	log.Println("im here ")
	log.Println(query)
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
	var result []AppleOffre
	for _, row := range rows[1:] {
		if len(row.FindAll("td")) > 1 {
			col := row.FindAll("td")
			offre := AppleOffre{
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

func (db Database) Get_infos(ctx *gin.Context) {

	// get_id from path
	keywordIDStr := ctx.Param("keyword_id")
	if keywordIDStr == "" {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "Keyword ID is missing"})
		return
	}

	// convert keyword id to int
	keyword_id, err := strconv.Atoi(keywordIDStr)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "Invalid keyword ID"})
		return
	}

	// retrieve keyword object
	var keyword keywords.Keyword

	if result := db.DB.First(&keyword, keyword_id); errors.Is(result.Error, gorm.ErrRecordNotFound) {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "Keyword not found"})
		return
	}
	company_id := keyword.CompanyId

	var results []AppleOffre
	cookies_header := get_cookies()

	// search pages offre
	response_body := search(keyword.Name, cookies_header)
	nbr_of_pages := nbr_pages(response_body)

	// loop through pages and collect infos

	for i := 1; i <= nbr_of_pages; i++ {
		data, err := get_infos(ctx, keyword.Name, cookies_header, strconv.Itoa(i))
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
			return
		}
		for j := range data {
			data[j].CompanyId = company_id // set the company_id field of each AppleOffre object to the company_id value from the keyword object
			if data[j].CompanyId != company_id {
				ctx.JSON(http.StatusBadRequest, gin.H{"message": "Keyword ID does not match AppleOffre Keyword ID"})
				return
			}
		}
		results = append(results, data...)
	}
	// Remove the first element from the slice
	results = results[1:]

	// Check if the keyword's company_id matches the company's company_id
	if result := db.DB.First(&keyword, keyword_id); errors.Is(result.Error, gorm.ErrRecordNotFound) || keyword.CompanyId != company_id {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "Keyword not found for this company"})
		return
	}

	for _, offre := range results {
		if CheckOfferExists(db.DB, offre) {
			fmt.Printf("AppleOffre with acheteur_public=%s , objet=%s, and company_id=%d already exists in the database\n", offre.AcheteurPublic, offre.Objet, offre.CompanyId)
		}
	}

	ctx.JSON(http.StatusOK, gin.H{"results": results})
}
