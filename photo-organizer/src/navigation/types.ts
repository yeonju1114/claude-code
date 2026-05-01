import { NavigatorScreenParams } from '@react-navigation/native';

export type GalleryStackParamList = {
  Gallery: undefined;
  PhotoDetail: { photoId: string };
  AlbumView: { albumId: string; albumName: string };
};

export type TabParamList = {
  GalleryTab: NavigatorScreenParams<GalleryStackParamList>;
  AlbumsTab: undefined;
  DuplicatesTab: undefined;
  ScanTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Main: NavigatorScreenParams<TabParamList> | undefined;
};
