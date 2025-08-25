const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'mitvatalaviya@gmail.com',
        pass: 'pken nsmb syga xjew' 
    }
});

module.exports = transporter;
