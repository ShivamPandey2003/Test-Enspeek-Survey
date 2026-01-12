import { Component, ElementRef, ViewChild, OnInit, AfterViewChecked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { BotService } from 'src/app/services/bot.service';
import { SystemService } from 'src/app/services/system.service';

@Component({
  selector: 'app-chat-window',
  templateUrl: './chat-window.component.html',
  styleUrls: ['./chat-window.component.css']
})
export class ChatWindowComponent implements OnInit, AfterViewChecked {

  chat: any[] = [];
  masterData: any = this.systemSr.getLocalStorage();
  surveyId: string = '';
  studyId: string = '';
  ID: string = '';
  preCode: string[] = [];
  finalData: any;
  token: string = '';
  userQues: string = '';
  userInput: boolean = false;
  @ViewChild('userResInput', { static: false }) userResInput!: ElementRef<HTMLInputElement>;
  @ViewChild('messages') private messagesRef!: ElementRef;
  

  constructor(
    private route: ActivatedRoute,
    private systemSr: SystemService,
    private botService: BotService,
    private toastr: ToastrService
  ) { }

  // ngOnInit() {
  //   this.finalData = this.route.snapshot.queryParams;
  //   console.log(this.route.snapshot.queryParams)
  //   console.log(this.finalData)
  //   this.studyId = this.finalData["gear"];
  //   this.token = this.finalData["token"];
  //   this.ID = this.finalData["ID"];
  //   this.surveyId = this.finalData["zone"];
  //   if (!this.masterData) {
  //     this.masterData = { sessionID: '' };
  //   }
  //   this.getChatHistoryOrBot()
  // }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      console.log('Query Params:', params);

      this.finalData = params;
      this.studyId = params['gear'];
      this.token = params['token'];
      this.ID = params['ID'];
      this.surveyId = params['zone'];

      if (!this.masterData) {
        this.masterData = { sessionID: '' };
      }

      this.getChatHistoryOrBot();
    });
  }

  setFocus() {
    requestAnimationFrame(() => {
      if (this.userResInput?.nativeElement) {
        this.userResInput.nativeElement.focus();
      }
    });
  }
  

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    if (this.messagesRef) {
      this.messagesRef.nativeElement.scroll({
        top: this.messagesRef.nativeElement.scrollHeight,
        left: 0,
        behavior: 'smooth'
      });
    }
  }

  getChatBot() {
    let adPayload = {
      content: '',
      status: '',
      flag: 0,
      sessionID: this.masterData['sessionID'],
      apiToken: this.masterData['token'],
      surveyID: this.surveyId,
      processID: this.studyId,
      ID: this.ID,
      preCode: []
    };

    this.botService.callApi('chatbotv3', { body: adPayload }).subscribe(
      async (response) => {  
        this.chat = response['response'];
        console.log(this.chat);
        this.ID = response['response'][0].ID;
        this.masterData['sessionID'] = response['response'][0]['session_id'];
        this.systemSr.setLocalStorage({ ...this.masterData, ID: this.ID });

        if (this.chat[0]?.currentQues?.qtype === 'info') {
          setTimeout(() => {
            this.chatBotAfterInfoQuestion();
          }, 8000);
          
         }
         
         },
      
    );
  }
  
  getChatHistoryOrBot() {
    if (!this.masterData['sessionID'] && !this.userInput) {
      this.getChatBot();
    } else {
      this.getChatHistory();
    }
  }

  chatBotAfterInfoQuestion() {
    let adPayload = {
      content: '#info_question#',
      status: 'continue',
      flag: 0,
      sessionID: this.masterData['sessionID'],
      apiToken: this.masterData['token'],
      surveyID: this.surveyId,
      processID: this.studyId,
      ID: this.ID,
      preCode: []
    };

    this.botService.callApi('chatbotv3', { body: adPayload }).subscribe(
      (response) => {
        let currentQues = response['response'][0]?.currentQues;
        this.chat.push(response['response'][0]);
        if (currentQues?.qtype === 'info') {
          setTimeout(() => {
            this.chatBotAfterInfoQuestion();
          }, 500);
        }
      },
    );
  }  

  selectOption(optionId?: string) {
    let lastChat = this.chat[this.chat.length - 1];
    if (optionId) {
      lastChat.response = optionId;
    }
    let selectedOptions: string[] = [];
    this.preCode = lastChat.currentQues.qRowOptionList.map((option: any) => option.optionID)

    if (lastChat.currentQues.qRowOptionList) {
      for (let option of lastChat.currentQues.qRowOptionList) {
        if (option.checked) {
          selectedOptions.push(option.optionText);
        }
      }
    }

    if (lastChat.currentQues.qtype === 'multiple-select' && selectedOptions.length === 0) {
      this.toastr.warning('Please select at least one option');
      return;
    }

    let opPayload = {
      content: lastChat.response,
      status: 'continue',
      sessionID: this.masterData['sessionID'],
      flag: 0,
      surveyID: this.surveyId,
      processID: this.studyId,
      ID: this.ID,
      preCode: this.preCode
    };
    console.log(opPayload)

    if (lastChat.currentQues.qtype === 'multiple-select') {
      opPayload.content = selectedOptions.join('&^');
      lastChat['response'] = selectedOptions.join(', ');
    }
    lastChat.loading = true;
    this.botService.callApi('chatbotv3', { body: opPayload }).subscribe(
      (response) => {
        lastChat['submitted'] = true;
        let previousQuestion = response['response'][0]['prevQues'];
        lastChat.currentQues.qRowOptionList.forEach((option: any) => {
          option.checked = previousQuestion.option_id.includes(option.optionID);
        });

        this.chat.push(response.response[0]);
        lastChat.loading = false;
        let newQues = response.response[0]?.currentQues;
        if (newQues.qtype === 'info') {
          this.chatBotAfterInfoQuestion();
        }

        lastChat.loading = false;
      }
    );
  }

  replaceSymbols(response: string): string {
    return response ? response.replace(/&\^/g, ', ') : '';
  }

  userQuestion(event: Event) {
    event.preventDefault();
    let lastChat = this.chat[this.chat.length - 1];
    this.preCode = lastChat.currentQues.qRowOptionList.map((option: any) => option.optionID);

    let uqPayload = {
      content: this.userQues,
      status: 'continue',
      sessionID: this.masterData['sessionID'],
      flag: 1,
      surveyID: this.surveyId,
      processID: this.studyId,
      ID: this.ID,
      preCode: this.preCode
    };
    this.userQues = '';
    lastChat.loading = true;

    this.botService.callApi('chatbotv3', { body: uqPayload }).subscribe(
      (response) => {
        lastChat['submitted'] = true;
        lastChat.loading = false;

        let previousQuestion = response['response'][0]['prevQues'];

        if (previousQuestion && previousQuestion.response) {
          lastChat['response'] = previousQuestion.response;
        }
        lastChat.currentQues.qRowOptionList.forEach((option: any) => {
          option.checked = previousQuestion.option_id.includes(option.optionID);
        });

        this.chat.push(response.response[0]);
        lastChat.loading = false;
      }  
      
    );
  }
  
  getChatHistory() {
    if (!this.ID) {
      this.ID = this.masterData['ID'];
    }
  
    let adPayload = {
      sessionID: this.masterData['sessionID'],
      apiToken: this.masterData['token'],
      surveyID: this.surveyId,
      processID: this.studyId,
      ID: this.ID
    };
    
    this.botService.callApi('chatbot_history', { body: adPayload }).subscribe((response) => {
      if (response['header']['code'] === 200) {
        this.chat = response['response'];
        this.chat.forEach(msg => {
          msg.staticTextComplete = true;  
          msg.qtextComplete = true;      
          msg.disclaimerComplete = true;  
          msg.fromHistory = true;
        });
      }
    });
  }
  
}
