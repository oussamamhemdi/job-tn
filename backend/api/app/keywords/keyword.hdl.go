package keywords

import (
	//"log"
	"net/http"
	"os"
	"regexp"
	"strconv"

	//"template_rest_api/api/app/user"
	"template_rest_api/middleware"

	"github.com/casbin/casbin/v2"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Database struct {
	DB       *gorm.DB
	Enforcer *casbin.Enforcer
}

// create new keyword
func (db Database) NewKeyword(ctx *gin.Context) {

	// init vars
	var keyword Keyword
	empty_reg, _ := regexp.Compile(os.Getenv("EMPTY_REGEX"))

	// unmarshal sent json
	if err := ctx.ShouldBindJSON(&keyword); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// check fields
	if empty_reg.MatchString(keyword.Name) {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "invalid fields"})
		return
	}

	// session informations
	session := middleware.ExtractTokenValues(ctx)

	// init new keyword
	new_keyword := Keyword{
		Name:      keyword.Name,
		CreatedBy: session.UserID,
		CompanyId: session.CompanyID,
	}

	// create new keyword
	if _,err := NewKeyword(db.DB, new_keyword); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "created"})
} 

// get all keywords from database
func (db Database) GetKeywords(ctx *gin.Context) {

	// get keywords
	keyword, err := GetKeywords(db.DB)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, keyword)
}

// search keywords from database
func (db Database) SearchKeywords(ctx *gin.Context) {

	// init vars
	var keyword Keyword

	// unmarshal sent json
	if err := ctx.ShouldBindJSON(&keyword); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	//search keywords
	keywords, err := SearchKeywords(db.DB, keyword)
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, keywords)
}

// update keyword
func (db Database) UpdateKeyword(ctx *gin.Context) {

	// init vars
	var keyword Keyword
	empty_reg, _ := regexp.Compile(os.Getenv("EMPTY_REGEX"))

	if err := ctx.ShouldBindJSON(&keyword); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// check fields
	if empty_reg.MatchString(keyword.Name) {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": "invalid fields"})
		return
	}

	// get id value from path
	keyword_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
	}

	// init update keyword
	update_keyword := Keyword{
		ID:   uint(keyword_id),
		Name: keyword.Name,
	}

	if err = UpdateKeywords(db.DB, update_keyword); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "updated"})
}

// delete keyword from database
func (db Database) DeleteKeywords(ctx *gin.Context) {

	// get id value from path
	keyword_id, err := strconv.Atoi(ctx.Param("id"))
	if err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	// delete keyword
	if err := DeleteKeywords(db.DB, uint(keyword_id)); err != nil {
		ctx.JSON(http.StatusBadRequest, gin.H{"message": err.Error()})
		return
	}

	ctx.JSON(http.StatusOK, gin.H{"message": "deleted"})
}
