import React, { useState, useContext, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "@react-native-vector-icons/ionicons";
import { ThemeContext } from "../Theme/ThemeContext";

import { getRooms, createTestRoom } from "../api/chatApi";

const ORANGE = "#F97316";
const DARK_ORANGE = "#EA580C";
const LIGHT_ORANGE = "#FFF7ED";
const BORDER_ORANGE = "#FED7AA";
const TEXT_DARK = "#1F2937";
const TEXT_SECONDARY = "#64748B";

const MessagesScreen = ({ navigation }) => {
  const { theme } = useContext(ThemeContext);

  const [messages, setMessages] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);

  const loadRooms = useCallback(async () => {
    try {
      setLoading(true);

      const res = await getRooms();
      const rooms = res?.data?.data || [];

      const formatted = rooms.map((item, index) => ({
        id: item._id,
        name: `Chat ${index + 1}`,
        message: "Tap to open chat",
      }));

      setMessages(formatted);
    } catch (err) {
      console.log("ROOM ERROR:", err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const handleCreateRoom = async () => {
    if (creatingRoom) return;

    try {
      setCreatingRoom(true);

      await createTestRoom();
      await loadRooms();
    } catch (err) {
      console.log(
        "CREATE ROOM ERROR:",
        err.response?.data || err.message
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((itemId) => itemId !== id)
        : [...prev, id]
    );
  };

  const cancelSelection = () => {
    setSelectMode(false);
    setSelectedIds([]);
  };

  const deleteSelected = () => {
    setMessages((prev) =>
      prev.filter((item) => !selectedIds.includes(item.id))
    );

    cancelSelection();
  };

  const deleteAll = () => {
    setMessages([]);
    setSelectedIds([]);
    setSelectMode(false);
    setMenuVisible(false);
  };

  const renderItem = ({ item }) => {
    const selected = selectedIds.includes(item.id);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.messageRow,
          selected && styles.selectedRow,
        ]}
        onPress={() => {
          if (selectMode) {
            toggleSelect(item.id);
          } else {
            navigation.navigate("ChatScreen", {
              roomId: item.id,
            });
          }
        }}
      >
        {selectMode ? (
          <Icon
            name={selected ? "checkbox" : "square-outline"}
            size={24}
            color={ORANGE}
            style={styles.selectionIcon}
          />
        ) : (
          <View style={styles.avatar}>
            <Icon
              name="chatbubble-ellipses"
              size={23}
              color={ORANGE}
            />
          </View>
        )}

        <View style={styles.messageContent}>
          <Text
            style={[
              styles.name,
              { color: theme.text || TEXT_DARK },
            ]}
          >
            {item.name}
          </Text>

          <Text style={styles.message}>{item.message}</Text>
        </View>

        {!selectMode && (
          <View style={styles.arrowContainer}>
            <Icon
              name="chevron-forward"
              size={18}
              color={ORANGE}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.background || "#F8FAFC" },
      ]}
    >
      <StatusBar
        backgroundColor={theme.background || "#F8FAFC"}
        barStyle="dark-content"
      />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => {
            if (selectMode) {
              cancelSelection();
            } else {
              navigation.goBack();
            }
          }}
          activeOpacity={0.7}
        >
          <Icon
            name={selectMode ? "close" : "arrow-back"}
            size={23}
            color={TEXT_DARK}
          />
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerText}>
            {selectMode ? "Select Chats" : "Messages"}
          </Text>

          <Text style={styles.headerSubtitle}>
            {selectMode
              ? `${selectedIds.length} selected`
              : "Your conversations"}
          </Text>
        </View>

        {selectMode ? (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => {
              if (selectedIds.length === messages.length) {
                setSelectedIds([]);
              } else {
                setSelectedIds(messages.map((item) => item.id));
              }
            }}
            activeOpacity={0.7}
          >
            <Icon
              name="checkmark-done-outline"
              size={23}
              color={ORANGE}
            />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setMenuVisible(true)}
            activeOpacity={0.7}
          >
            <Icon
              name="ellipsis-vertical"
              size={23}
              color={TEXT_DARK}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* CREATE CHAT */}
      {!selectMode && (
        <TouchableOpacity
          style={[
            styles.createButton,
            creatingRoom && styles.disabledButton,
          ]}
          onPress={handleCreateRoom}
          disabled={creatingRoom}
          activeOpacity={0.85}
        >
          {creatingRoom ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <View style={styles.createIcon}>
                <Icon
                  name="add"
                  size={22}
                  color={ORANGE}
                />
              </View>

              <Text style={styles.createButtonText}>
                Create New Chat
              </Text>

              <Icon
                name="arrow-forward"
                size={19}
                color="#FFFFFF"
              />
            </>
          )}
        </TouchableOpacity>
      )}

      {/* CHAT LIST */}
      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>
          {selectMode ? "Choose conversations" : "Recent Chats"}
        </Text>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{messages.length}</Text>
        </View>
      </View>

      <View
        style={[
          styles.box,
          { backgroundColor: theme.card || "#FFFFFF" },
        ]}
      >
        {loading && messages.length === 0 ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={ORANGE} />
            <Text style={styles.stateSubtitle}>
              Loading conversations...
            </Text>
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={
              messages.length === 0
                ? styles.emptyList
                : styles.listContent
            }
            refreshing={loading}
            onRefresh={loadRooms}
            ItemSeparatorComponent={() => (
              <View style={styles.divider} />
            )}
            ListEmptyComponent={() => (
              <View style={styles.centerState}>
                <View style={styles.emptyIcon}>
                  <Icon
                    name="chatbubbles-outline"
                    size={38}
                    color={ORANGE}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  No conversations yet
                </Text>

                <Text style={styles.stateSubtitle}>
                  Create a new chat to get started.
                </Text>
              </View>
            )}
          />
        )}
      </View>

      {/* BOTTOM DELETE BAR */}
      {selectMode && selectedIds.length > 0 && (
        <View style={styles.bottomBar}>
          <Text style={styles.selectedCount}>
            {selectedIds.length} selected
          </Text>

          <TouchableOpacity
            style={styles.deleteButton}
            onPress={deleteSelected}
            activeOpacity={0.8}
          >
            <Icon
              name="trash-outline"
              size={19}
              color="#FFFFFF"
            />

            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* MENU MODAL */}
      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[
              styles.menuBox,
              { backgroundColor: theme.card || "#FFFFFF" },
            ]}
            onPress={() => {}}
          >
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setSelectMode(true);
                setSelectedIds([]);
                setMenuVisible(false);
              }}
            >
              <Icon
                name="checkbox-outline"
                size={20}
                color={ORANGE}
              />

              <Text style={styles.menuItem}>Select Chats</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setMenuVisible(false);

                if (messages.length === 0) return;

                // This clears only the local list.
                deleteAll();
              }}
            >
              <Icon
                name="trash-outline"
                size={20}
                color="#DC2626"
              />

              <Text style={styles.menuDeleteItem}>Delete All</Text>
            </TouchableOpacity>

            <View style={styles.menuDivider} />

            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => setMenuVisible(false)}
            >
              <Icon
                name="close-circle-outline"
                size={20}
                color={TEXT_SECONDARY}
              />

              <Text style={styles.menuItem}>Cancel</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 10,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitleContainer: {
    flex: 1,
    marginHorizontal: 13,
  },

  headerText: {
    color: TEXT_DARK,
    fontSize: 24,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: TEXT_SECONDARY,
    fontSize: 12,
    marginTop: 4,
  },

  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: ORANGE,
    borderRadius: 16,
    padding: 13,
    marginBottom: 27,
    shadowColor: ORANGE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 7,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.7,
  },

  createIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  createButtonText: {
    flex: 1,
    marginLeft: 12,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  listTitle: {
    fontSize: 17,
    color: TEXT_DARK,
    fontWeight: "800",
  },

  countBadge: {
    marginLeft: 9,
    minWidth: 25,
    height: 25,
    paddingHorizontal: 7,
    borderRadius: 9,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  countText: {
    color: ORANGE,
    fontSize: 12,
    fontWeight: "800",
  },

  box: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 19,
    paddingHorizontal: 13,
    overflow: "hidden",
  },

  listContent: {
    paddingVertical: 5,
  },

  messageRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 3,
    borderRadius: 12,
  },

  selectedRow: {
    backgroundColor: LIGHT_ORANGE,
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
  },

  messageContent: {
    flex: 1,
    marginLeft: 13,
  },

  name: {
    fontSize: 15,
    fontWeight: "800",
  },

  message: {
    fontSize: 12,
    color: TEXT_SECONDARY,
    marginTop: 5,
  },

  selectionIcon: {
    marginRight: 10,
  },

  arrowContainer: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginLeft: 5,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },

  centerState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  emptyIcon: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  emptyTitle: {
    color: TEXT_DARK,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center",
  },

  stateSubtitle: {
    color: TEXT_SECONDARY,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 8,
  },

  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 13,
    marginTop: 12,
  },

  selectedCount: {
    color: TEXT_DARK,
    fontSize: 13,
    fontWeight: "700",
  },

  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#DC2626",
    borderRadius: 11,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },

  deleteText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.25)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingTop: 65,
    paddingRight: 20,
  },

  menuBox: {
    width: 190,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  menuOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 5,
    gap: 11,
  },

  menuItem: {
    color: TEXT_DARK,
    fontSize: 13,
    fontWeight: "600",
  },

  menuDeleteItem: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },

  menuDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
  },
});

export default MessagesScreen;