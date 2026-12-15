package server

import (
	"flag"
	"net/http"
	"fmt"
	"log"
	"os"
	//"errors"
	api "template_rest_api/api"
      "sync"
	"template_rest_api/cronjob"
	"github.com/gorilla/websocket"
	"template_rest_api/api/app/marchespublics"
  // notification"template_rest_api/api/app/notification"
	"template_rest_api/database"
	"time"
	"github.com/casbin/casbin/v2"
	gormadapter "github.com/casbin/gorm-adapter/v3"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

type Database struct {
	DB *gorm.DB
}
var clients = make(map[*websocket.Conn]bool) // Connected clients
var clientMutex sync.Mutex 
// New channel to notify WebSocket handler about new appels d'offres
var notificationChannel = make(chan []marchespublics.AppleOffre)
func init() {
	if err := godotenv.Load(); err != nil {
		log.Fatal("[WARNING]", err)
	}
}

/*var upgrader = websocket.Upgrader{
	
	CheckOrigin: func(r *http.Request) bool {
	   return true
	},
}*/

// database connection
func DBConnection() (*gorm.DB, error) {

	// create database logger
	newLogger := logger.New(
		log.New(os.Stdout, "\r\n", log.LstdFlags),
		logger.Config{
			SlowThreshold: time.Second,
			Colorful:      true,
			LogLevel:      logger.Info,
		},
	)

	// database url
	url := fmt.Sprintf("host=" + os.Getenv("DB_HOST") + " user=" + os.Getenv("DB_USER") + " password=" + os.Getenv("DB_PASSWORD") + " dbname=" + os.Getenv("DB_NAME") + " port=" + os.Getenv("DB_PORT") + " sslmode=disable")

	return gorm.Open(postgres.Open(url), &gorm.Config{Logger: newLogger})
}
func enableCors() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "*")
		c.Header("Access-Control-Allow-Headers", "*")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}
// Function to send notifications to connected clients
func NotifyClients(newAppelsDOffre []marchespublics.AppleOffre) {
	clientMutex.Lock()
	defer clientMutex.Unlock()

	for conn := range clients {
		// Send new appels d'offres to connected clients
		if writeErr := conn.WriteJSON(newAppelsDOffre); writeErr != nil {
			log.Println("Error sending notification to client:", writeErr)
		} else {
			log.Println("Notification sent to client:", conn.RemoteAddr())
		}
	}
}
func handleWebSocket(w http.ResponseWriter, r *http.Request) {
	upgrader := websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool {
			return true // Allow connections from any origin
		},
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Failed to upgrade to WebSocket:", err)
		return
	}
	// Send a test notification message to the frontend
    notification := map[string]string{"message": "Test notification"}
    if writeErr := conn.WriteJSON(notification); writeErr != nil {
        log.Println("Error sending test notification:", writeErr)
    } else {
        log.Println("Test notification sent to client:", conn.RemoteAddr())
    }

	// Add client to connected clients list
	clientMutex.Lock()
	clients[conn] = true
	clientMutex.Unlock()

	// Listen for WebSocket events
	// Listen for WebSocket events
    for {
        _, message, err := conn.ReadMessage()
        if err != nil {
            log.Println("Error reading WebSocket message:", err)
            break
        }
        log.Println("Received message from client:", conn.RemoteAddr(), "Message:", string(message))
    }

	// Remove client from connected clients list
	clientMutex.Lock()
	delete(clients, conn)
	clientMutex.Unlock()

	conn.Close()
	log.Println("WebSocket connection closed with client:", conn.RemoteAddr())
}
// Function to start the WebSocket notification loop
func StartNotificationLoop() {
	for {
		// Wait for new appels d'offres from the notification channel
		newAppelsDOffre := <-notificationChannel

		// Notify connected clients
		NotifyClients(newAppelsDOffre)
	}
}
// run database
func RunServer() {

  // database connection
	db, err := DBConnection()
	if err != nil {
		panic(fmt.Sprintf("[WARNING] database connection: %v", err))
	}

	// initialize casbin adapter
	adapter, err := gormadapter.NewAdapterByDB(db)
	if err != nil {
		panic(fmt.Sprintf("[WARNING] failed to initialize casbin adapter: %v", err))
	}

	// load model configuration file and policy store adapter
	enforcer, err := casbin.NewEnforcer("config/rbac_model.conf", adapter)
	if err != nil {
		panic(fmt.Sprintf("[WARNING] failed to create casbin enforcer: %v", err))
	}

	// check database migration
	// define a bool flag
	database_flag := flag.Bool("database", false, "Bool variable to create database")
	flag.Parse()

	// just create database and quit
	if *database_flag {
		// auto migrate tables & create root user
		database.AutoMigrateDatabase(db, enforcer)
		return
	}
	
		
	// declare api routes

	router := gin.Default()

	// Enable CORS middleware
	router.Use(enableCors())
	// create api routes group
	router_api := router.Group("/api")
	{
		// call API routes by adding /api as a prefix
		api.RoutesApis(router_api, db, enforcer)
	}
	
	go cronjob.StartCron()
	

	router.GET("/ws", func(c *gin.Context) {
		handleWebSocket(c.Writer, c.Request)
	})

	// run the server
	router.Run(os.Getenv("APP_PORT"))

}
