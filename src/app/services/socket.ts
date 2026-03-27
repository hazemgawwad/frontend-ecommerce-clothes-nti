import { Injectable,signal } from '@angular/core';
import {io, Socket } from 'socket.io-client'

@Injectable({
 providedIn: 'root'
})
export class SocketService {
  private socket: Socket;
  public isConnected = signal(false);
  public newOrderNotification = signal<any>(null);

  constructor() {
    this.socket = io('http://localhost:5000');

    this.socket.on('connect', () => {
      this.isConnected.set(true);
      console.log('Connected to Server! ');
    });

    this.socket.on('newOrder', (data) => {
      this.newOrderNotification.set(data);
    });

    this.socket.on('disconnect', () => {
      this.isConnected.set(false);
    });
  }
}
