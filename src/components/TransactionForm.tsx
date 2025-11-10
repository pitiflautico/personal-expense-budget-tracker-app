import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Platform,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Category, TransactionType } from '../types';
import CategoryList from './CategoryList';

interface TransactionFormProps {
  initialType?: TransactionType;
  initialAmount?: string;
  initialCategoryId?: string;
  initialDate?: Date;
  initialNote?: string;
  categories: Category[];
  onSubmit: (data: {
    type: TransactionType;
    amount: number;
    categoryId: string;
    date: string;
    note?: string;
  }) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const TransactionForm: React.FC<TransactionFormProps> = ({
  initialType = 'expense',
  initialAmount = '',
  initialCategoryId = '',
  initialDate = new Date(),
  initialNote = '',
  categories,
  onSubmit,
  onCancel,
  submitLabel = 'Save Transaction',
}) => {
  const { theme } = useTheme();

  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState(initialAmount);
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [date, setDate] = useState(initialDate);
  const [note, setNote] = useState(initialNote);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const filteredCategories = categories.filter((cat) => cat.type === type);
  const selectedCategory = categories.find((cat) => cat.id === categoryId);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }

    if (!categoryId) {
      newErrors.category = 'Please select a category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    onSubmit({
      type,
      amount: parseFloat(amount),
      categoryId,
      date: date.toISOString(),
      note: note.trim() || undefined,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Type Selector */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: theme.text }]}>Transaction Type</Text>
        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'expense' && { backgroundColor: theme.error },
              type !== 'expense' && { backgroundColor: theme.border },
            ]}
            onPress={() => {
              setType('expense');
              setCategoryId('');
            }}
          >
            <Text
              style={[
                styles.typeButtonText,
                { color: type === 'expense' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              💸 Expense
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'income' && { backgroundColor: theme.success },
              type !== 'income' && { backgroundColor: theme.border },
            ]}
            onPress={() => {
              setType('income');
              setCategoryId('');
            }}
          >
            <Text
              style={[
                styles.typeButtonText,
                { color: type === 'income' ? '#FFFFFF' : theme.textSecondary },
              ]}
            >
              💰 Income
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Amount Input */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: theme.text }]}>Amount *</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.surface,
              color: theme.text,
              borderColor: errors.amount ? theme.error : theme.border,
            },
          ]}
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            if (errors.amount) setErrors({ ...errors, amount: '' });
          }}
          placeholder="0.00"
          placeholderTextColor={theme.textSecondary}
          keyboardType="decimal-pad"
        />
        {errors.amount && (
          <Text style={[styles.errorText, { color: theme.error }]}>{errors.amount}</Text>
        )}
      </View>

      {/* Category Selector */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: theme.text }]}>Category *</Text>
        <TouchableOpacity
          style={[
            styles.categorySelector,
            {
              backgroundColor: theme.surface,
              borderColor: errors.category ? theme.error : theme.border,
            },
          ]}
          onPress={() => setShowCategoryModal(true)}
        >
          {selectedCategory ? (
            <View style={styles.selectedCategory}>
              <View style={[styles.categoryIcon, { backgroundColor: selectedCategory.color }]}>
                <Text style={styles.icon}>{selectedCategory.icon}</Text>
              </View>
              <Text style={[styles.categoryName, { color: theme.text }]}>
                {selectedCategory.name}
              </Text>
            </View>
          ) : (
            <Text style={[styles.placeholder, { color: theme.textSecondary }]}>
              Select a category
            </Text>
          )}
        </TouchableOpacity>
        {errors.category && (
          <Text style={[styles.errorText, { color: theme.error }]}>{errors.category}</Text>
        )}
      </View>

      {/* Date Display */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: theme.text }]}>Date</Text>
        <View
          style={[
            styles.dateDisplay,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.dateText, { color: theme.text }]}>{formatDate(date)}</Text>
        </View>
      </View>

      {/* Note Input */}
      <View style={styles.section}>
        <Text style={[styles.label, { color: theme.text }]}>Note (Optional)</Text>
        <TextInput
          style={[
            styles.textArea,
            { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border },
          ]}
          value={note}
          onChangeText={setNote}
          placeholder="Add a note..."
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.primary }]}
          onPress={handleSubmit}
        >
          <Text style={styles.submitButtonText}>{submitLabel}</Text>
        </TouchableOpacity>

        {onCancel && (
          <TouchableOpacity
            style={[styles.cancelButton, { borderColor: theme.border }]}
            onPress={onCancel}
          >
            <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Category Modal */}
      <Modal visible={showCategoryModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Text style={[styles.closeButton, { color: theme.primary }]}>Close</Text>
              </TouchableOpacity>
            </View>
            <CategoryList
              categories={filteredCategories}
              selectedCategoryId={categoryId}
              onCategoryPress={(category) => {
                setCategoryId(category.id);
                setShowCategoryModal(false);
                if (errors.category) setErrors({ ...errors, category: '' });
              }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    fontWeight: 'bold',
  },
  categorySelector: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    minHeight: 60,
    justifyContent: 'center',
  },
  selectedCategory: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 20,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
  },
  placeholder: {
    fontSize: 16,
  },
  dateDisplay: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
  dateText: {
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
  submitButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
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
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    height: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TransactionForm;
