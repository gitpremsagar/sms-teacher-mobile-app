import { useCallback } from "react";
import { View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  NotificationCard,
  useNotificationExpansion,
} from "@/components/notifications/NotificationCard";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { spacing } from "@/constants/theme";
import { fetchNotifications } from "@/lib/teacher-api";
import { queryKeys } from "@/lib/query-client";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.notifications,
    queryFn: fetchNotifications,
    staleTime: 30_000,
  });

  useRefreshOnFocus(queryKeys.notifications);

  const handleMarkedRead = useCallback(
    (id: string) => {
      queryClient.setQueryData(
        queryKeys.notifications,
        (current: typeof data) =>
          current?.map((item) =>
            item.id === id ? { ...item, read: true } : item,
          ),
      );
    },
    [queryClient],
  );

  const { expandedId, handleToggle } = useNotificationExpansion(handleMarkedRead);

  if (isLoading) {
    return <LoadingState message="Loading notifications..." />;
  }

  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  const notifications = data ?? [];

  if (notifications.length === 0) {
    return (
      <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <EmptyState title="No notifications yet" />
      </Screen>
    );
  }

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()} padded={false}>
      <View style={{ flex: 1, minHeight: 400, padding: spacing.lg }}>
        <FlashList
          data={notifications}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          renderItem={({ item }) => (
            <NotificationCard
              notification={item}
              expanded={expandedId === item.id}
              onToggle={(n) => void handleToggle(n)}
            />
          )}
        />
      </View>
    </Screen>
  );
}
