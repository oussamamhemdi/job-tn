package notification

import (
	"template_rest_api/middleware"
	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
 )

// declare notifications routes
func Routesnotification(router *gin.RouterGroup, db *gorm.DB, enforcer *casbin.Enforcer) {

	baseInstance := Database{DB: db, Enforcer: enforcer}
	router.GET("/get", middleware.Authorize("notification", "read", enforcer), baseInstance.Get_notifications)
	router.PUT("/updateAll", middleware.Authorize("notification", "write", enforcer),baseInstance.UpdateAllnotifications) 
    router.DELETE("/:id", middleware.Authorize("notifications", "write", enforcer), baseInstance.DeleteNotification)
}