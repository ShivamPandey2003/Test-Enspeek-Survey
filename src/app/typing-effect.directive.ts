import { Directive, ElementRef, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

@Directive({
  selector: '[appTypingEffect]'
})
export class TypingEffectDirective {
  @Input() text: string = '';
  @Input() disableTyping: boolean = false; 
  @Output() typingCompleted: EventEmitter<void> = new EventEmitter<void>();
  typingSpeed: number = 10;

  constructor(private el: ElementRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['text'] && this.text) {
      if (this.disableTyping) {
        this.el.nativeElement.innerHTML = this.text;  
        this.typingCompleted.emit();
      } else {
        this.startTypingEffect();
      }
    }
  }

  private startTypingEffect(): void {
    let element = this.el.nativeElement;
    element.innerHTML = '';
    let i = 0;

    let type = () => {
      if (i < this.text.length) {
        element.innerHTML += this.text.charAt(i);
        i++;
        setTimeout(type, this.typingSpeed);
      } else {
        this.typingCompleted.emit(); 
      }
    };

    type();
  }
}
