package keywords

import (
	"template_rest_api/middleware"

	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// declare keywords routes
func RoutesKeywords(router *gin.RouterGroup, db *gorm.DB, enforcer *casbin.Enforcer) {

	baseInstance := Database{DB: db, Enforcer: enforcer}

	router.POST("/new", middleware.Authorize("keywords", "write", enforcer), baseInstance.NewKeyword)
	router.GET("/all", middleware.Authorize("keywords", "read", enforcer), baseInstance.GetKeywords)
	router.POST("/search", middleware.Authorize("keywords", "read", enforcer), baseInstance.SearchKeywords)
	router.PUT("/:id", middleware.Authorize("keywords", "write", enforcer), baseInstance.UpdateKeyword)
	router.DELETE("/:id", middleware.Authorize("keywords", "write", enforcer), baseInstance.DeleteKeywords)
}