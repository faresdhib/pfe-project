const db = require("../config/db");

const UserService = {

    getUserByEmail: (email) => {

        return new Promise((resolve, reject) => {

            const sql = "SELECT * FROM utilisateur WHERE email=?";

            db.query(sql, [email], (err, result) => {

                if (err) {
                    reject(err);
                } else {
                    resolve(result[0]);
                }

            });

        });

    }

};

module.exports = UserService;