export {};

declare global {
  interface Window {
    electronAPI: {
      openFileDialog: () => Promise<string | null>;
      saveFileDialog: () => Promise<string | null>;
      alignImages: (params: {
        referencePath: string;
        targetPath: string;
        method: string;
        minMatches: number;
        ratioThreshold: number;
      }) => Promise<any>;
      saveImage: (sourcePath: string, destinationPath: string) => Promise<{ success: boolean; error?: string }>;
    };
  }
}
