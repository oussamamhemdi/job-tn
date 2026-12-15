package notification

import (
	//"net/http
    //"github.com/gin-gonic/gin"
   "gorm.io/gorm"
)
// Notification is the model for notification data
type Notification struct {
	ID         uint   `gorm:"column:id;autoIncrement;primaryKey" json:"id"`
	Title       string `json:"title"`
	Description string `json:"description"`
	DateEcheance string `json:"date_echeance"`
	IsRead      bool   `json:"is_read"`
	IsShow      bool   `json:"is_show"`
	gorm.Model
}

func NewNotification(db *gorm.DB, notification Notification) (Notification, error) {
	return notification, db.Create(&notification).Error
}
func GetAll (db *gorm.DB) (notification []Notification, err error) {
	return notification, db.Find(&notification).Error
}
// update notification
func UpdateNotification(db *gorm.DB, notification Notification) error {
	return db.Save(&notification).Error
}
func DeleteNotification(db *gorm.DB, notification_id uint) error {
	return db.Where("id=?", notification_id ).Delete(&Notification{}).Error
}