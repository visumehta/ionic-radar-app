import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { CommonModule } from '@angular/common';

interface Blip {
  x: number;
  y: number;
}

@Component({
  selector: 'app-radar',
  templateUrl: './radar.component.html',
  styleUrls: ['./radar.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class RadarComponent implements OnChanges {
  @Input() predictions: cocoSsd.DetectedObject[] = [];

  blips: Blip[] = [];

  // Real-world sizes of objects in meters.
  OBJECT_SIZES: { [key: string]: number } = {
    person: 1.7,
    car: 1.8,
    bicycle: 1.0,
  };

  // Average focal length in pixels. This is an approximation.
  FOCAL_LENGTH = 600;

  RADAR_RADIUS = 150; // Half of the radar container width/height
  MAX_DISTANCE = 20; // Max distance in meters to display on the radar

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['predictions']) {
      this.updateBlips();
    }
  }

  updateBlips(): void {
    this.blips = this.predictions.map(prediction => {
      const [x, y, width, height] = prediction.bbox;
      const objectClass = prediction.class;
      const objectSizeInPixels = height;

      let distance = -1;
      if (this.OBJECT_SIZES[objectClass]) {
        distance = (this.OBJECT_SIZES[objectClass] * this.FOCAL_LENGTH) / objectSizeInPixels;
      }

      if (distance > 0 && distance <= this.MAX_DISTANCE) {
        // Calculate the position on the radar
        // Assuming the center of the image is the center of the radar
        const centerX = 0; // Relative to the image
        const centerY = 0; // Relative to the image

        // Calculate the angle of the object relative to the center of the image
        // We'll use the center of the bounding box for this
        const objectCenterX = x + width / 2;
        const objectCenterY = y + height / 2;

        // Normalize coordinates to be relative to the image center
        const normalizedX = objectCenterX - (this.RADAR_RADIUS * 2 / 2); // Assuming image width is RADAR_RADIUS * 2
        const normalizedY = objectCenterY - (this.RADAR_RADIUS * 2 / 2); // Assuming image height is RADAR_RADIUS * 2

        const angle = Math.atan2(normalizedY, normalizedX); // Angle in radians

        // Map the distance to the radar radius
        const radarDistance = (distance / this.MAX_DISTANCE) * this.RADAR_RADIUS;

        // Calculate blip position on the radar
        return {
          x: this.RADAR_RADIUS + radarDistance * Math.cos(angle),
          y: this.RADAR_RADIUS + radarDistance * Math.sin(angle),
        };
      }

      return null;
    }).filter((blip): blip is Blip => blip !== null);
  }
}