package notification

import (
	   //"log"
	   "net/http"
	   "gorm.io/gorm"
      "github.com/gin-gonic/gin"
	  "github.com/casbin/casbin/v2"
	//"template_rest_api/api/app/user"
	"template_rest_api/api/app/marchespublics"
      "strconv"
)
type Database struct {
	DB       *gorm.DB
	Enforcer *casbin.Enforcer
}

// CreateNotification handles the creation of a new notification
func CreateNotification(offre marchespublics.AppleOffre, db *gorm.DB) error {
	// Create a new notification instance based on the "AppleOffre" data
	notification := Notification{
		Title:       offre.AcheteurPublic,
		Description: offre.Objet,
		DateEcheance: offre.Echeance,
		IsRead:      false, // You can set other fields as needed
		IsShow:      false,
	}

	// Save the notification to the database using GORM
	if result := db.Create(&notification); result.Error != nil {
		return result.Error
	}

	return nil
}
// get all notifications
func (db Database) Get_notifications(ctx *gin.Context) {

	// get roles from database
	notifications, err := GetAll(db.DB)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, notifications)
}
// UpdateAllnotifications updates IsShow to true for all notifications
func (db Database) UpdateAllnotifications(ctx *gin.Context) {
	// Retrieve all notifications from the database where IsShow is false
	var notifications []Notification
	if err := db.DB.Where("is_show = ?", false).Find(&notifications).Error; err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to retrieve notifications"})
		return
	}

	// Set IsShow to true for all notifications
	for _, notification := range notifications {
		notification.IsShow = true
		if err := UpdateNotification(db.DB, notification); err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update notifications"})
			return
		}
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "All notifications updated successfully"})
}
// delete keyword from database
func (db Database) DeleteNotification(ctx *gin.Context) {

	// get id value from path
	notification_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// delete keyword
	if err := DeleteNotification(db.DB, uint(notification_id)); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "deleted"})
}












/*package notification

import (
	 
   // "encoding/json"
//	"log"
	"net/http"
	"sync"

	
	"github.com/gorilla/websocket"
	"regexp"
	"os"
	"reflect"
	//"log"
	"template_rest_api/api/app/user"
     "template_rest_api/middleware"
	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	//"fmt"
	//"time"
       "strconv"
	"gorm.io/gorm"
)

type Database struct {
	DB       *gorm.DB
	Enforcer *casbin.Enforcer
}
var connectedUsers = make(map[user.User]*websocket.Conn) // Connected users and their WebSocket connections
var connectedUsersMutex sync.Mutex 

// NewNotificationWithWebSocket creates and saves a new notification, and broadcasts it to connected clients via WebSocket.
func (db Database) NewNotificationWithWebSocket(ctx *gin.Context) {
	var notification Notification
	upgrader := websocket.Upgrader{
		CheckOrigin: func(r *http.Request) bool {
			return true // Allow connections from any origin
		},
	}

	conn, err := upgrader.Upgrade(ctx.Writer, ctx.Request, nil)
	if err != nil {
		ctx.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer conn.Close()
    // session informations
	session := middleware.ExtractTokenValues(ctx)

	// init new notification
	new_notification := Notification{
		Message:      notification.Message,
		Read : false ,
		Created_by : session.UserID,
		
	}
// create new notification 
	if _,err := NewNotification(db.DB, new_notification); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}
     var user user.User
	// Broadcast the notification to all connected clients
	connectedUsersMutex.Lock()
	for connectedUser, client := range connectedUsers {
		if connectedUser.ID != user.ID {
			err := client.WriteJSON(notification)
			if err != nil {
				client.Close()
				delete(connectedUsers, connectedUser)
			}
		}
	}
	connectedUsersMutex.Unlock()

	ctx.JSON(http.StatusOK, gin.H{"message": "notification sent"})
}
// get all notifications 
func (db Database) GetNotification(ctx *gin.Context) {

	// get roles from database
	notifications, err := GetAll(db.DB)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, notifications)
}
// update keyword
func (db Database) Update(ctx *gin.Context) {

	// init vars
	var notification Notification
	empty_reg, _ := regexp.Compile(os.Getenv("EMPTY_REGEX"))

	if err := ctx.ShouldBindJSON(&notification); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// check fields
	if empty_reg.MatchString(notification.Message) {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "invalid fields"})
		return
	}
	// Check if the Read field is a boolean
readFieldType := reflect.TypeOf(notification.Read)
if readFieldType.Kind() != reflect.Bool {
	ctx.JSON(http.StatusBadRequest, gin.H{"message": "invalid field: Read"})
	return
}

	// get id value from path
	notification_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
	}

	// init update keyword
	update_notification := Notification{
		ID:   uint(notification_id),
		Message: notification.Message,
	}

	if err = UpdateNotification(db.DB, update_notification); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "Notification updated"})
}

// delete role from database
func (db Database) DeleteNotification(ctx *gin.Context) {

	// get id value from path
	notification_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// delete notification
	err = DeleteNotification(db.DB, uint(notification_id))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "deleted"})
}*/
