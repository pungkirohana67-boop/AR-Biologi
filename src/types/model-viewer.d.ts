import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export interface ModelViewerElement extends HTMLElement {
  src: string;
  poster?: string;
  alt?: string;
  ar?: boolean;
  arModes?: string;
  cameraControls?: boolean;
  autoRotate?: boolean;
  cameraOrbit?: string;
  cameraTarget?: string;
  fieldOfView?: string;
  shadowIntensity?: string;
  exposure?: string;
  readonly canActivateAR: boolean;
  activateAR: () => Promise<void>;
  getCameraOrbit?: () => { theta: number; phi: number; radius: number };
  zoom?: (keyPresses: number) => void;
  resetTurntableRotation?: () => void;
  jumpCameraToGoal?: () => void;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<
        HTMLAttributes<ModelViewerElement> & {
          src?: string;
          poster?: string;
          alt?: string;
          ar?: boolean | string;
          'ar-modes'?: string;
          'ar-scale'?: string;
          'ar-placement'?: string;
          'xr-environment'?: boolean | string;
          bounds?: 'tight' | 'legacy';
          autoplay?: boolean | string;
          'tone-mapping'?: 'neutral' | 'aces' | 'agx' | 'commerce';
          'camera-controls'?: boolean | string;
          'auto-rotate'?: boolean | string;
          'rotation-per-second'?: string;
          'camera-orbit'?: string;
          'camera-target'?: string;
          'min-camera-orbit'?: string;
          'max-camera-orbit'?: string;
          'field-of-view'?: string;
          'min-field-of-view'?: string;
          'max-field-of-view'?: string;
          'shadow-intensity'?: string;
          'shadow-softness'?: string;
          exposure?: string;
          'interaction-prompt'?: string;
          'touch-action'?: string;
          loading?: string;
          reveal?: string;
          ref?: React.Ref<ModelViewerElement>;
        },
        ModelViewerElement
      >;
    }
  }
}
