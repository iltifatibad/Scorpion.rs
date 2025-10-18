use actix_cors::Cors;
use actix_web::http::uri::Authority;
use actix_web::{http, web, App, HttpServer};
use dotenv::dotenv;
pub mod schema;
pub mod smtp;
use crate::schema::*;
use crate::usertoken::*;
use token::*;
pub mod app;
pub mod token;
pub mod usertoken;
use crate::app::*;
use crate::token::*;
use actix_web::{get, web::ServiceConfig, Error, HttpResponse};
use libsql::Builder;
use shuttle_actix_web::ShuttleActixWeb;
use shuttle_runtime::SecretStore;
use std::fs;
use std::fs::File;
use std::io::{Read, Write};

fn config_handler(config: &mut web::ServiceConfig) {
    let cors = Cors::default()
        .allowed_origin("https://www.authub.tech")
        .allowed_origin("https://api.authub.tech")
        .allowed_origin("http://localhost:5173")
        .allowed_methods(vec!["GET", "POST"])
        .allowed_headers(vec!["Content-Type", "Authorization"]);
    let scope = web::scope("")
        .service(web::resource("/user/create").to(create_user))
        .service(web::resource("/user/login").to(login_user))
        .service(web::resource("/user/get/data").to(get_data)) // Get Basic User Datas ( Id, Name, SurName, Email, Company, Plan )
        .service(web::resource("/account/createtoken").to(tokenuser)) // Personal Token For Admin User. If u want a lot of tokens for ur users u should create first personal token .
        .service(web::resource("/user/get/tokendata").to(tokenuserstatistics)) // It returns ur private token which created for create another tokens for ur users . It fetch with ur id for get token .
        .service(web::resource("/create/usertoken").to(createusertoken))
        .service(web::resource("/create/token/user").to(personaltokens)) // It creates a personal tokens for ur users . Reqs : Priv Tokens As Auth, Id and UserName ( It must be different in every time )
        .service(web::resource("/auth").to(auth)) // This is for auth OTP code. When u press verify code it post input to this end-point .
        .service(web::resource("/sendotp").to(sendotp)) // This is for sending otp code second time
        .service(web::resource("/auth/token").to(auth_token)) // This is for auth token. For example is the token are experied or smth. like this.
        .wrap(cors);
    config.service(scope);
}

pub async fn check_f() {
    let home_dir = std::env::current_dir().expect("Failed to get home directory");
    println!(" HOME DIRRRRR : {:?}", home_dir);
    let private_key_path = home_dir.join("private_key.pem");
    let public_key_path = home_dir.join("public_key.pem");

    if fs::exists(&private_key_path).unwrap() {
        println!("File Exists");
    } else {
        println!("Creating Keys");
        match File::create(private_key_path.clone()) {
            Ok(_) => {
                println!(
                    " NEW PRIVATE KEY CREATED : PATH {:?}",
                    private_key_path.clone()
                )
            }
            Err(_) => {}
        };

        match File::create(public_key_path.clone()) {
            Ok(_) => {}
            Err(_) => {}
        };

        KeysCreator.keyscreator().await;
    }
}

#[shuttle_runtime::main]
async fn main(
    #[shuttle_runtime::Secrets] secrets: SecretStore,
) -> ShuttleActixWeb<impl FnOnce(&mut ServiceConfig) + Send + Clone + 'static> {
    dotenv().ok();

    check_f().await;

    let db_url = secrets.get("TURSO_DATABASE_URL").unwrap();
    let auth_token = secrets.get("TURSO_AUTH_TOKEN").unwrap();
    let priv_key = secrets.get("PRIVATE_KEY_PATH").unwrap();
    let pub_key = secrets.get("PUBLIC_KEY_PATH").unwrap();

    let db = Builder::new_remote(db_url, auth_token)
        .build()
        .await
        .expect("Failed to connect to database");

    let conn = web::Data::new(db);

    let keys_data = web::Data::new(KeysPaths {
        priv_key: priv_key,
        public_key: pub_key,
    });

    let config = move |cfg: &mut web::ServiceConfig| {
        cfg.app_data(conn.clone());
        cfg.app_data(keys_data.clone());
        config_handler(cfg);
    };

    Ok(config.into())
}
