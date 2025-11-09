FROM node:20
WORKDIR /usr/src/app
COPY app/package*.json ./
RUN npm install --legacy-peer-deps
COPY app/ .
EXPOSE 19000 19001 19002
RUN npm install -g @expo/ngrok
RUN npx expo install expo-location
RUN npm install zustand
RUN npm install styled-components
RUN npm install --save-dev @types/styled-components-react-native
RUN npx expo install react-native-reanimated
RUN npx expo install expo-navigation-bar
RUN npm install moti
RUN npm install react-native-keyboard-aware-scroll-view
RUN npx expo install expo-keep-awake expo-constants
RUN npx expo install moti react-native-reanimated
RUN npm install react-native-draggable-flatlist
RUN npm install expo-linear-gradient
RUN npx expo install expo-haptics
RUN npm install @supabase/supabase-js
RUN npm install @react-native-async-storage/async-storage
RUN npm install uuid
RUN npx expo install react-native-get-random-values
CMD ["npx", "expo", "start", "--tunnel"]
