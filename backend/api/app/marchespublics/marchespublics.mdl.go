package marchespublics

import (
	"fmt"
	//"errors"
	//"template_rest_api/api/app/keywords"

	"gorm.io/gorm"
)

type AppleOffre struct {
	ID             uint   `gorm:"column:id;autoIncrement;primaryKey" json:"id"`
	AcheteurPublic string `gorm:"column:acheteur_public" json:"acheteur_public"`
	DatePub        string `gorm:"column:date_pub" json:"date_pub"`
	Type           string `gorm:"column:type" json:"type"`
	Objet          string `gorm:"column:objet" json:"objet"`
	Echeance       string `gorm:"column:echeance" json:"echeance"`
	CompanyId      uint   `gorm:"column:company_id" json:"company_id"`
	CreatedBy      uint   `gorm:"column:created_by" json:"created_by"`
	gorm.Model
}

// create new apple d'offre
func NewAppleOffre(db *gorm.DB, appleoffre AppleOffre) (AppleOffre, error) {
	return appleoffre, db.Create(&appleoffre).Error
}

// get all apples d'offres
func GetAll(search string, db *gorm.DB) (appleoffre []AppleOffre, err error) {
	// return appleoffre, db.Find(&appleoffre).Error

	if err := db.Where("acheteur_public LIKE ? OR objet LIKE ?", "%"+search+"%", "%"+search+"%").Find(&appleoffre).Error; err != nil {
		return nil, err
	}

	return appleoffre, nil
}

// check apple d'offre exists
func CheckOfferExists(db *gorm.DB, offre AppleOffre) bool {
	// init vars
	appleOffre := &AppleOffre{}

	// check if row exists
	check := db.Where("acheteur_public=? AND objet=? AND company_id=?", offre.AcheteurPublic, offre.Objet, offre.CompanyId).First(&appleOffre)
	if check.Error != nil {
		return false
	}

	if check.RowsAffected == 0 {
		return false
	} else {
		fmt.Println("Row already exists!")
		return true
	}
}

// search offre
func SearchOffre(db *gorm.DB, offre AppleOffre) (offres []AppleOffre, err error) {
	return offres, db.Where(&offre).Find(&offres).Error
}

// get_infos
func Get_infos(db *gorm.DB, keyword_id uint) (results []AppleOffre, err error) {
	return results, db.Where("id=?", keyword_id).Find(&results).Error
}

// delete keyword
func DeleteOffre(db *gorm.DB, offre_id uint) error {
	return db.Where("id=?", offre_id).Delete(&AppleOffre{}).Error

}
