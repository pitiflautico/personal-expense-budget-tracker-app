import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../contexts/ThemeContext';
import CategoryList from '../components/CategoryList';
import categoryManager from '../services/categoryManager';
import { Category, TransactionType } from '../types';

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181',
  '#AA96DA', '#FCBAD3', '#A8D8EA', '#6BCF7F', '#4CAF50',
  '#8BC34A', '#CDDC39', '#FFA726', '#FF7043', '#EC407A',
];

const ICONS = ['🍔', '🚗', '🛍️', '🎬', '💡', '🏥', '📚', '📦', '💰', '💼', '📈', '💵', '🏠', '✈️', '🎮'];

const CategoriesScreen = () => {
  const { theme } = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    color: COLORS[0],
    icon: ICONS[0],
    type: 'expense' as TransactionType,
    monthlyBudget: '',
  });

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [])
  );

  const loadCategories = async () => {
    const cats = await categoryManager.getAllCategories();
    setCategories(cats);
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      color: COLORS[0],
      icon: ICONS[0],
      type: 'expense',
      monthlyBudget: '',
    });
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      color: category.color,
      icon: category.icon,
      type: category.type,
      monthlyBudget: category.monthlyBudget?.toString() || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    try {
      const categoryData = {
        name: formData.name.trim(),
        color: formData.color,
        icon: formData.icon,
        type: formData.type,
        monthlyBudget: formData.monthlyBudget ? parseFloat(formData.monthlyBudget) : undefined,
      };

      if (editingCategory) {
        await categoryManager.updateCategory(editingCategory.id, categoryData);
      } else {
        await categoryManager.createCategory(categoryData);
      }

      setShowModal(false);
      loadCategories();
      Alert.alert('Success', `Category ${editingCategory ? 'updated' : 'created'} successfully!`);
    } catch (error) {
      console.error('Error saving category:', error);
      Alert.alert('Error', 'Failed to save category. Please try again.');
    }
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await categoryManager.deleteCategory(category.id);
            loadCategories();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Categories</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: theme.primary }]}
          onPress={openAddModal}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <CategoryList
        categories={categories}
        onCategoryPress={openEditModal}
      />

      {/* Add/Edit Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </Text>

              {/* Name */}
              <Text style={[styles.label, { color: theme.text }]}>Name *</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Category name"
                placeholderTextColor={theme.textSecondary}
              />

              {/* Type */}
              <Text style={[styles.label, { color: theme.text }]}>Type *</Text>
              <View style={styles.typeContainer}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    formData.type === 'expense' && { backgroundColor: theme.error },
                    formData.type !== 'expense' && { backgroundColor: theme.border },
                  ]}
                  onPress={() => setFormData({ ...formData, type: 'expense' })}
                >
                  <Text style={[styles.typeButtonText, { color: formData.type === 'expense' ? '#FFF' : theme.textSecondary }]}>
                    Expense
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    formData.type === 'income' && { backgroundColor: theme.success },
                    formData.type !== 'income' && { backgroundColor: theme.border },
                  ]}
                  onPress={() => setFormData({ ...formData, type: 'income' })}
                >
                  <Text style={[styles.typeButtonText, { color: formData.type === 'income' ? '#FFF' : theme.textSecondary }]}>
                    Income
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Icon */}
              <Text style={[styles.label, { color: theme.text }]}>Icon *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconScroll}>
                {ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      { backgroundColor: theme.surface, borderColor: formData.icon === icon ? theme.primary : theme.border },
                    ]}
                    onPress={() => setFormData({ ...formData, icon })}
                  >
                    <Text style={styles.iconText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Color */}
              <Text style={[styles.label, { color: theme.text }]}>Color *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorScroll}>
                {COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color, borderColor: formData.color === color ? theme.text : 'transparent' },
                    ]}
                    onPress={() => setFormData({ ...formData, color })}
                  />
                ))}
              </ScrollView>

              {/* Budget */}
              <Text style={[styles.label, { color: theme.text }]}>Monthly Budget (Optional)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
                value={formData.monthlyBudget}
                onChangeText={(text) => setFormData({ ...formData, monthlyBudget: text })}
                placeholder="0.00"
                placeholderTextColor={theme.textSecondary}
                keyboardType="decimal-pad"
              />

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: theme.primary }]}
                  onPress={handleSave}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>

                {editingCategory && (
                  <TouchableOpacity
                    style={[styles.deleteButton, { backgroundColor: theme.error }]}
                    onPress={() => {
                      setShowModal(false);
                      handleDelete(editingCategory);
                    }}
                  >
                    <Text style={styles.deleteButtonText}>Delete</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.cancelButton, { borderColor: theme.border }]}
                  onPress={() => setShowModal(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  addButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    height: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  iconScroll: {
    flexDirection: 'row',
  },
  iconOption: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 3,
  },
  iconText: {
    fontSize: 30,
  },
  colorScroll: {
    flexDirection: 'row',
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    borderWidth: 3,
  },
  buttonContainer: {
    marginTop: 24,
    marginBottom: 40,
  },
  saveButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CategoriesScreen;
