package main

import (
	"template_rest_api/cronjob"
	"template_rest_api/server"
)

func main() {

	// run server on port APP_PORT
	server.RunServer()
	go cronjob.StartCron()
}
