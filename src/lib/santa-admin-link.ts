/** Separate, short-lived, one-time email credentials. They cannot be used as session cookies. */
import {sha256Hex} from './volunteer-auth';
// Private notices and the one-time credential go directly to the authorized organizer.
export const SANTA_NOTICE_ADMIN='sabina.castronovo@lombardia.cri.it';
export const SANTA_NOTICE_RECIPIENT=SANTA_NOTICE_ADMIN;
export const SANTA_NOTICE_ORIGIN='https://natale.crimonza.org';
export const SANTA_LINK_AGE=24*3600;
export const SANTA_LINK_PATTERN=/^[A-Za-z0-9_-]{43}$/;
export function santaLinkHash(token:string){
 if(!SANTA_LINK_PATTERN.test(token))throw new Error('Link non valido.');
 return sha256Hex('santa-admin-mail-link:v1:'+token);
}
export function santaAdminNoticeUrl(token:string){
 if(!SANTA_LINK_PATTERN.test(token))throw new Error('Link non valido.');
 return SANTA_NOTICE_ORIGIN+'/babbo-natale/organizzatori#accesso='+token;
}
