// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root'
// })
// export class UrlService {

//   constructor() { }
// }

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UrlService {
  callApi(
    arg0: string,
    arg1: { body: { email: any; password: any }; observe: string }
  ) {
    throw new Error('Method not implemented.');
  }

  urlObject: any;

  // **************************Development Url************************************
  // *****************************************************************************

  // Api urls
  // url = 'https://dev.viewcurry.com/conversational_survey';
  // dev url``
  // url = 'https://dev.viewcurry.com/conv_ai_bot_v3';
  url = 'https://enspeek-survey-staging.fly.dev/';
  // url = 'https://enspeek-survey-be.fly.dev';
  // url = "https://querynest.com/conversationai-bot-services";


  // ****************************************************************************
  // ****************************************************************************

  constructor() {
    this.urlObject = {
      login: {
        method: 'POST',
        url: this.url + '/login',
      },

      chatbot: {
        method: 'POST',
        url: this.url + '/chatbot',
      },
      chatbotv2: {
        method: 'POST',
        url: this.url + '/chatbotv2',
      },
      chatbotv3: {
        method: 'POST',
        url: this.url + '/chatbotv3',
      },

      chatbot_history: {
        method: 'POST',
        url: this.url + '/chat_history',
      },

      search_keyword: {
        method: 'POST',
        url: this.url + 'lookup_address',
      },

      save_property_selection: {
        method: 'POST',
        url: this.url + 'save_property_selection',
      },

      previousQues: {
        method: 'POST',
        url: this.url + '/prevQues',
      },

      clearHistory: {
        method: 'POST',
        url: this.url + '/clearHistory',
      },

      signUp: {
        method: 'POST',
        url: this.url + '/signup',
      },

      selectTemplate: {
        method: 'POST',
        url: this.url + '/getSurveyID',
      },
    };
  }
}




// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class UrlsService {
//   private apiUrl = 'https://dev.viewcurry.com/conv_ai_bot/chatbot';
//   urlObject: any;

//   constructor(private http: HttpClient) {}

//   getQuestions(): Observable<any> {
//     return this.http.post('https://dev.viewcurry.com/conv_ai_bot/chatbot', { /* payload */ });
//   }

// //   getQuestions(payload: any): Observable<any> {
// //   return this.http.post('https://dev.viewcurry.com/conv_ai_bot/chatbot', payload);
// // }

// }

