import { router, useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconButton } from '@/components/ui/icon-button';
import { NoticeCard } from '@/components/ui/notice-card';
import { ProjectFooter } from '@/components/ui/project-footer';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SectionLabel } from '@/components/ui/section-label';
import { Layout, Spacing, type ThemePalette } from '@/constants/theme';
import { ChatInputBar } from '@/features/assistant/components/chat-input-bar';
import { ChatMessageItem } from '@/features/assistant/components/chat-message-item';
import { ChatSessionCard } from '@/features/assistant/components/chat-session-card';
import { ChatSuggestion } from '@/features/assistant/components/chat-suggestion';
import { SUGGESTED_QUESTION } from '@/features/assistant/constants';
import { useChatMessages } from '@/features/assistant/hooks/use-chat-messages';
import { useTheme } from '@/hooks/use-theme';

const IOS_KEYBOARD_OFFSET = 10;

export default function ChatScreen() {
  const styles = createStyles(useTheme());
  const params = useLocalSearchParams<{ imageUri?: string }>();
  const imageUri = typeof params.imageUri === 'string' ? params.imageUri : undefined;

  const { message, setMessage, messages, sendMessage, updateFeedback } =
    useChatMessages(imageUri);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? IOS_KEYBOARD_OFFSET : 0}
      >
        <View style={styles.header}>
          <ScreenHeader
            title="SkinAI chat"
            variant="page"
            trailing={
              <IconButton
                variant="plain"
                icon="circleHelp"
                accessibilityLabel="About SkinAI"
                onPress={() => router.push('/about')}
              />
            }
          />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <NoticeCard title="Learning assistant, not a diagnosis">
            Answers explain general skin-health information. They do not assess risk, change your
            analysis result, or replace a dermatologist.
          </NoticeCard>

          <SectionLabel label="Current session" />
          <ChatSessionCard hasImage={Boolean(imageUri)} />

          <SectionLabel label="Conversation" />
          {messages.map((item) => (
            <ChatMessageItem key={item.id} message={item} onFeedback={updateFeedback} />
          ))}

          <SectionLabel label="Suggested question" />
          <ChatSuggestion question={SUGGESTED_QUESTION} onSelect={sendMessage} />

          <ProjectFooter />
        </ScrollView>

        <ChatInputBar value={message} onChangeText={setMessage} onSend={sendMessage} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(colors: ThemePalette) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
    },
    header: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Layout.screenPaddingTop,
      paddingBottom: Spacing.two,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: Layout.screenPadding,
      paddingTop: Spacing.two,
      paddingBottom: Layout.screenPaddingBottom,
      gap: Layout.cardGap,
    },
  });
}
