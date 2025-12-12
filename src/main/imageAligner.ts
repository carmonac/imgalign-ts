import cv from '@u4/opencv4nodejs';
import * as fs from 'fs';
import * as path from 'path';

export type AlignmentMethod = 'SIFT' | 'ORB' | 'AKAZE';

export interface AlignmentResult {
  success: boolean;
  alignedImagePath?: string;
  matches?: number;
  scale?: number;
  rotation?: number;
  error?: string;
}

export interface TransformationInfo {
  scale: number;
  rotation: number;
}

export async function alignImages(
  referencePath: string,
  targetPath: string,
  method: AlignmentMethod = 'SIFT',
  minMatches: number = 10,
  ratioThreshold: number = 0.75
): Promise<AlignmentResult> {
  try {
    // Read images
    const refImage = cv.imread(referencePath);
    const targetImage = cv.imread(targetPath);

    // Convert to grayscale
    const grayRef = refImage.cvtColor(cv.COLOR_BGR2GRAY);
    const grayTarget = targetImage.cvtColor(cv.COLOR_BGR2GRAY);

    // Select detector based on method
    let detector: any;
    let normType: number;

    switch (method) {
      case 'SIFT':
        detector = new cv.SIFTDetector();
        normType = cv.NORM_L2;
        break;
      case 'ORB':
        detector = new cv.ORBDetector(5000);
        normType = cv.NORM_HAMMING;
        break;
      case 'AKAZE':
        detector = new cv.AKAZEDetector();
        normType = cv.NORM_HAMMING;
        break;
      default:
        throw new Error(`Unknown method: ${method}`);
    }

    // Detect keypoints and compute descriptors
    console.log('Detector methods:', Object.keys(detector));
    console.log('Has detectAndCompute?', typeof detector.detectAndCompute);

    let kp1: any, des1: any, kp2: any, des2: any;

    if (detector.detectAndCompute) {
      // Use detectAndCompute if available (more reliable)
      console.log('Using detectAndCompute...');
      const result1 = detector.detectAndCompute(grayRef);
      const result2 = detector.detectAndCompute(grayTarget);
      console.log('Result1:', result1);
      console.log('Result1 keys:', Object.keys(result1));
      kp1 = result1.keyPoints;
      des1 = result1.descriptors;
      kp2 = result2.keyPoints;
      des2 = result2.descriptors;
    } else {
      // Fallback to detect + compute
      console.log('Using detect + compute...');
      kp1 = detector.detect(grayRef);
      kp2 = detector.detect(grayTarget);
      console.log('Keypoints detected:', kp1.length, kp2.length);
      // In @u4/opencv4nodejs, compute() returns the descriptor matrix directly
      des1 = detector.compute(grayRef, kp1);
      des2 = detector.compute(grayTarget, kp2);
      console.log('Computed1:', des1);
      console.log('Computed1 keys:', Object.keys(des1));
    }

    console.log('des1:', des1);
    console.log('des2:', des2);
    console.log('des1.rows:', des1?.rows);
    console.log('des2.rows:', des2?.rows);

    if (!des1 || !des2 || des1.rows === 0 || des2.rows === 0) {
      throw new Error('Failed to compute descriptors');
    }

    // Match features using BFMatcher
    const matcher = new cv.BFMatcher(normType);
    const matches = matcher.knnMatch(des2, des1, 2);

    // Apply ratio test to filter good matches
    const goodMatches: any[] = [];
    for (const matchPair of matches) {
      const matchArray: any = matchPair;
      if (matchArray.length >= 2) {
        const m: any = matchArray[0];
        const n: any = matchArray[1];
        if (m && n && m.distance < ratioThreshold * n.distance) {
          goodMatches.push(m);
        }
      }
    }

    if (goodMatches.length < minMatches) {
      throw new Error(`Not enough matches found: ${goodMatches.length} < ${minMatches}`);
    }

    console.log('Good matches:', goodMatches.length);

    // Extract points from good matches
    // KeyPoints have a 'pt' property that is already a Point2 object
    const srcPts: any[] = [];
    const dstPts: any[] = [];

    for (const match of goodMatches) {
      const srcKp = kp2[match.queryIdx];
      const dstKp = kp1[match.trainIdx];
      // pt is already a Point2 object with x and y properties
      srcPts.push(srcKp.pt);
      dstPts.push(dstKp.pt);
    }

    console.log('Extracted', srcPts.length, 'point pairs for homography');

    // Find homography
    const homographyResult: any = cv.findHomography(
      srcPts,
      dstPts,
      cv.RANSAC,
      5.0
    );

    const homography: any = homographyResult.homography || homographyResult;

    if (!homography || (homography.rows !== undefined && homography.rows === 0)) {
      throw new Error('Failed to compute homography');
    }

    // Apply transformation
    const aligned = targetImage.warpPerspective(
      homography,
      new cv.Size(refImage.cols, refImage.rows)
    );

    // Extract transformation info
    const transformInfo = extractTransformation(homography);

    // Save aligned image to temp directory
    const tempDir = path.join(process.cwd(), '.temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    const timestamp = Date.now();
    const alignedPath = path.join(tempDir, `aligned_${timestamp}.png`);
    cv.imwrite(alignedPath, aligned);

    return {
      success: true,
      alignedImagePath: alignedPath,
      matches: goodMatches.length,
      scale: transformInfo.scale,
      rotation: transformInfo.rotation
    };

  } catch (error: any) {
    console.error('Error in alignImages:', error);
    return {
      success: false,
      error: error.message || 'Unknown error occurred'
    };
  }
}

function extractTransformation(matrix: any): TransformationInfo {
  // Extract scale and rotation from homography matrix
  const m00 = matrix.at(0, 0);
  const m01 = matrix.at(0, 1);
  const m10 = matrix.at(1, 0);
  const m11 = matrix.at(1, 1);

  // Calculate scale
  const sx = Math.sqrt(m00 * m00 + m01 * m01);
  const sy = Math.sqrt(m10 * m10 + m11 * m11);
  const scale = (sx + sy) / 2;

  // Calculate rotation angle
  const rotation = Math.atan2(m10, m00) * 180 / Math.PI;

  return { scale, rotation };
}

export function saveAlignedImage(sourcePath: string, destinationPath: string): boolean {
  try {
    fs.copyFileSync(sourcePath, destinationPath);
    return true;
  } catch (error) {
    console.error('Error saving image:', error);
    return false;
  }
}
