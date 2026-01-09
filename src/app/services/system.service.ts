import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Router, Event, NavigationStart, NavigationEnd } from '@angular/router';
import * as CryptoJS from 'crypto-js';
import { UrlService } from './url.service';

@Injectable({
  providedIn: 'root'
})
export class SystemService {

  encryptSecretKey = "r3@l@t!m3#in$!ght$k!mb3rlyh3rz0g";
  downloadHistory: boolean = false;
  currentUrl: any;
  keyUrl: string = 'gVG3C-8F2F2B6A3C1D2uG3G1B1F1md1D-13bgB-9qgdrkB-13B-11iC-9uI-8mieefF4fijtA2B2C2D1C5F1B1F1I4B8=='; //8451 key
  constructor(private httpClient: HttpClient, public urlsService: UrlService, private router: Router) { }

  encFrData(){
    let ec = btoa("ConversationalSurvey");
    return ec;
  }

  // encryptData(data:any) {
  //   try {
  //     return CryptoJS.AES.encrypt(JSON.stringify(data), this.encryptSecretKey).toString();
  //   } catch (e) {
      
  //   }
  // }

  decryptData(data:any) {
    try {
      const bytes = CryptoJS.AES.decrypt(data, this.encryptSecretKey);
      if (bytes.toString()) {
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      }
      return data;
    } catch (e) {
      
    }
  }

  getLocalStorage(){
    let lcData:any = sessionStorage.getItem(this.encFrData());
    let masterData = this.decryptData(JSON.parse(lcData));
    return masterData;
  }


  setLocalStorage(masterData: any){
    let reMain = (masterData);
    sessionStorage.setItem(this.encFrData(), JSON.stringify(reMain));
  }

  getMasterToken(){
    let lcData:any = sessionStorage.getItem(this.encFrData());
    let masterData = this.decryptData(JSON.parse(lcData));
    let headers = new HttpHeaders({'x-access-token': masterData['masterToken'] });
    return  headers;
  }
  
  }