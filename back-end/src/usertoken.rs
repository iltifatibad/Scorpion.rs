use actix_web::{web, Error, HttpRequest, HttpResponse};

use crate::{schema::Returntoken, token::TokenSchema};

pub async fn createusertoken(
    db: web::Data<libsql::Database>,
    req: HttpRequest,
    body: web::Json<Returntoken>,
) -> Result<HttpResponse, Error> {
    //let new_token = TokenSchema {
    //    user_id: req
    //          .headers()
    //          .get("Authorization")
    //          .unwrap()
    //          .to_str()
    //           .unwrap(),
    //};
    Ok(HttpResponse::Ok().finish())
}
