import { Component, ElementRef, ViewChild, OnInit } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton } from '@ionic/angular/standalone';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { RadarComponent } from '../radar/radar.component';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonButton, CommonModule, RadarComponent],
})
export class HomePage implements OnInit {
  @ViewChild('imageElement') imageElement: ElementRef | undefined;
  @ViewChild('canvasElement') canvasElement: ElementRef | undefined;

  imageSrc: SafeResourceUrl | undefined;
  model: cocoSsd.ObjectDetection | undefined;
  predictions: cocoSsd.DetectedObject[] = [];

  // Average focal length in pixels. This is an approximation.
  FOCAL_LENGTH = 600;

  // Real-world sizes of objects in meters.
  OBJECT_SIZES: { [key: string]: number } = {
    person: 1.7,
    car: 1.8,
    bicycle: 1.0,
  };

  constructor(private sanitizer: DomSanitizer) {}

  async ngOnInit() {
    await tf.ready();
    this.model = await cocoSsd.load();
  }

  async takePicture() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri,
      source: CameraSource.Camera
    });

    if (image.webPath) {
      this.imageSrc = this.sanitizer.bypassSecurityTrustResourceUrl(image.webPath);
    }
  }

  async detectObjects() {
    if (this.model && this.imageElement && this.canvasElement) {
      const image = this.imageElement.nativeElement;
      const canvas = this.canvasElement.nativeElement;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return;
      }

      canvas.width = image.width;
      canvas.height = image.height;

      this.predictions = await this.model.detect(image);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'red';
      ctx.font = '16px Arial';

      this.predictions.forEach(prediction => {
        const [x, y, width, height] = prediction.bbox;
        const objectClass = prediction.class;
        const objectSizeInPixels = height; // Use height for distance estimation

        let distance = -1;
        if (this.OBJECT_SIZES[objectClass]) {
          distance = (this.OBJECT_SIZES[objectClass] * this.FOCAL_LENGTH) / objectSizeInPixels;
        }

        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.stroke();
        ctx.fillStyle = 'red';
        const label = `${objectClass} (${Math.round(prediction.score * 100)}%)`;
        ctx.fillText(label, x, y > 10 ? y - 5 : 10);
        if (distance > 0) {
          ctx.fillText(`${distance.toFixed(2)}m`, x, y + height + 15);
        }
      });
    }
  }
}