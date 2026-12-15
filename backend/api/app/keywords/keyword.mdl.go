package keywords

import (
	"gorm.io/gorm"
)

type Keyword struct {
	ID         uint   `gorm:"column:id;autoIncrement;primaryKey" json:"id"`
	Name       string `gorm:"column:name;not null;unique" json:"name"`
	CompanyId uint      `gorm:"column:company_id" json:"company_id"`
	CreatedBy  uint   `gorm:"column:created_by" json:"created_by"`
	gorm.Model
}

// create new Keyword
func NewKeyword(db *gorm.DB, keyword Keyword) (Keyword, error) {
	return keyword, db.Create(&keyword).Error
}

// get all keywords
func GetKeywords(db *gorm.DB) (keyword []Keyword, err error) {
	return keyword, db.Find(&keyword).Error
}



// search keywords
func SearchKeywords(db *gorm.DB, keyword Keyword) (keywords []Keyword, err error) {
	return keywords, db.Where(&keyword).Find(&keywords).Error
}

// update keyword
func UpdateKeywords(db *gorm.DB, keyword Keyword) error {
	return db.Where("id=?", keyword.ID).Updates(&keyword).Error
}

// delete keyword
func DeleteKeywords(db *gorm.DB, company_id uint) error {
	return db.Where("id=?", company_id).Delete(&Keyword{}).Error
}