import crypto from 'crypto';

import { FIFTEEN_MINUTES, ONE_DAY } from '../constants/time.js';
import { Session } from '../models/session.js';

export const createSession = async (userId) => {
    // crypto.randomBytes(30) генерує криптографічно стійку випадкову послідовність,
    //  яку ми кодуємо в base64.
  const accessToken = crypto.randomBytes(30).toString('base64');
  const refreshToken = crypto.randomBytes(30).toString('base64');

  return Session.create({
    userId,
    accessToken,
    refreshToken,
    accessTokenValidUntil: new Date(Date.now() + FIFTEEN_MINUTES),
    refreshTokenValidUntil: new Date(Date.now() + ONE_DAY),
  });
};


export const setSessionCookies = (res, session) => {
  res.cookie('accessToken', session.accessToken, {
    // браузер не дає доступу до куки з JS (через document.cookie). 
    // Зменшує ризик витоку токенів через XSS.
    httpOnly: true,
    // браузер надсилає таку куку лише через HTTPS.
    secure: true,
    // дозволяє надсилати куку у крос-доменних запитах 
    // (коли фронтенд і бекенд на різних доменах/порталах). 
    // Важливо: SameSite=None вимагає secure: true
    sameSite: 'none',
    maxAge: FIFTEEN_MINUTES,
  });

  res.cookie('refreshToken', session.refreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: ONE_DAY,
  });

  res.cookie('sessionId', session._id, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    maxAge: ONE_DAY,
  });
};