package marchespublics

import (
	"template_rest_api/middleware"

	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// declare marchespublics routes
func RoutesMarchesPublics(router *gin.RouterGroup, db *gorm.DB, enforcer *casbin.Enforcer) {

	baseInstance := Database{DB: db, Enforcer: enforcer}

	router.POST("/new", middleware.Authorize("appleoffre", "write", enforcer), baseInstance.NewAppleOffre)
	router.GET("/all", middleware.Authorize("appleoffre", "read", enforcer), baseInstance.GetAll)
	router.POST("/search", middleware.Authorize("appleoffre", "read", enforcer), baseInstance.SearchOffre)
	router.DELETE("/:id", middleware.Authorize("appleoffre", "write", enforcer), baseInstance.DeleteOffre)
	router.GET("get_infos/:keyword_id", middleware.Authorize("appleoffre", "read", enforcer), baseInstance.Get_infos)
}
