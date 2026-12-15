package app

import (
	"template_rest_api/api/app/company"
	"template_rest_api/api/app/keywords"
	
	permission "template_rest_api/api/app/permission"
	"template_rest_api/api/app/role"
	"template_rest_api/api/app/user"
	"template_rest_api/api/app/marchespublics"
	notification "template_rest_api/api/app/notification"

	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

// declare app routes
func RoutesApps(router *gin.RouterGroup, db *gorm.DB, enforcer *casbin.Enforcer) {

	// user routes
	user.UserRoutes(router.Group("/user"), db, enforcer)

	// role routes
	role.RoutesRoles(router.Group("/role"), db, enforcer)

	// permission routes
	permission.RoutesPermissions(router.Group("/permission"), db, enforcer)

	// company routes
	company.RoutesCompanies(router.Group("/company"), db, enforcer)
	//keyword routes
	keywords.RoutesKeywords(router.Group("/keyword"),db,enforcer)
	//marchespublics
	marchespublics.RoutesMarchesPublics(router.Group("/marche"),db,enforcer)
	//notification
	notification.Routesnotification(router.Group("/notification"),db,enforcer)
}
