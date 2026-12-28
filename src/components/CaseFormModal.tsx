import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CASE_STATUS_OPTIONS,
  PHHC_CASE_TYPES,
  PHHC_YEARS,
} from '../data/phhc';
import 'react-native-get-random-values';
import { nanoid } from 'nanoid';
import { CaseNote, CaseStatus, SavedCase } from '../types';
import { colors, radius, spacing, statusPalette } from '../theme';
import { isValidIsoDate } from '../utils/caseHelpers';
import { PickerModal } from './PickerModal';

interface CaseFormModalProps {
  visible: boolean;
  initialCase?: Partial<SavedCase> | null;
  mode: 'create' | 'edit';
  onSave: (data: Omit<SavedCase, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

export function CaseFormModal({
  visible,
  initialCase,
  mode,
  onSave,
  onClose,
}: CaseFormModalProps) {
  const [caseType, setCaseType] = useState('CWP');
  const [caseNo, setCaseNo] = useState('');
  const [year, setYear] = useState('2026');
  const [title, setTitle] = useState('');
  const [petitioner, setPetitioner] = useState('');
  const [respondent, setRespondent] = useState('');
  const [advocate, setAdvocate] = useState('');
  const [diaryNo, setDiaryNo] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');
  const [category, setCategory] = useState('');
  const [respondentAdvocate, setRespondentAdvocate] = useState('');
  const [district, setDistrict] = useState('');
  const [listType, setListType] = useState('');
  const [finalOrderUploadedOn, setFinalOrderUploadedOn] = useState('');
  const [cnrNo, setCnrNo] = useState('');

  const [caseStatus, setCaseStatus] = useState<CaseStatus>('PENDING');
  const [nextHearingDate, setNextHearingDate] = useState('');
  const [courtRoom, setCourtRoom] = useState('');
  const [notes, setNotes] = useState<CaseNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setCaseType(initialCase?.caseType || 'CWP');
    setCaseNo(initialCase?.caseNo || '');
    setYear(initialCase?.year || '2026');
    setTitle(initialCase?.title || '');
    setPetitioner(initialCase?.petitioner || '');
    setRespondent(initialCase?.respondent || '');
    setAdvocate(initialCase?.advocate || '');
    setDiaryNo(initialCase?.diaryNo || '');
    setRegistrationDate(initialCase?.registrationDate || '');
    setCategory(initialCase?.category || '');
    setRespondentAdvocate(initialCase?.respondentAdvocate || '');
    setDistrict(initialCase?.district || '');
    setListType(initialCase?.listType || '');
    setFinalOrderUploadedOn(initialCase?.finalOrderUploadedOn || '');
    setCnrNo(initialCase?.cnrNo || '');

    setCaseStatus(initialCase?.status || 'PENDING');
    setNextHearingDate(initialCase?.nextHearingDate || '');
    setCourtRoom(initialCase?.courtRoom || '');
    setNotes(initialCase?.notes || []);
    setNewNote('');
    setError(null);
  }, [initialCase, visible]);

  const handleSubmit = () => {
    if (!caseType.trim()) {
      setError('Please select a Case Type.');
      return;
    }
    if (!caseNo.trim()) {
      setError('Please enter the Case Number.');
      return;
    }
    if (!year.trim()) {
      setError('Please select the Case Year.');
      return;
    }

    setError(null);
    onSave({
      caseType: caseType.trim().toUpperCase(),
      caseNo: caseNo.trim(),
      year: year.trim(),
      title: title.trim() || `${caseType.trim().toUpperCase()} ${caseNo.trim()}/${year.trim()}`,
      petitioner: petitioner.trim() || undefined,
      respondent: respondent.trim() || undefined,
      advocate: advocate.trim() || undefined,
      diaryNo: diaryNo.trim() || undefined,
      registrationDate: registrationDate.trim() || undefined,
      category: category.trim() || undefined,
      respondentAdvocate: respondentAdvocate.trim() || undefined,
      district: district.trim() || undefined,
      listType: listType.trim() || undefined,
      finalOrderUploadedOn: finalOrderUploadedOn.trim() || undefined,
      cnrNo: cnrNo.trim() || undefined,

      status: caseStatus,
      statusRaw: initialCase?.statusRaw,
      nextHearingDate: nextHearingDate.trim() || undefined,
      courtRoom: courtRoom.trim() || undefined,
      notes: notes,
    });
    onClose();
  };

  const addNote = () => {
    if (!newNote.trim()) return;
    setNotes((prev) => [
      ...prev,
      { id: nanoid(), text: newNote.trim(), createdAt: new Date().toISOString() },
    ]);
    setNewNote('');
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.heading}>
              {mode === 'create' ? 'Save Case to Tracker' : 'Update Case Details'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formContent}
          >
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Text style={styles.label}>
              Case Type <Text style={styles.req}>*</Text>
            </Text>
            <TouchableOpacity
              style={[styles.selectField, mode === 'edit' && styles.disabledInput]}
              onPress={() => mode === 'create' && setTypePickerOpen(true)}
            >
              <Text style={styles.selectText}>{caseType}</Text>
              <Ionicons
                name="chevron-down"
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>
                  Case No <Text style={styles.req}>*</Text>
                </Text>
                <TextInput
                  value={caseNo}
                  editable={mode === 'create'}
                  onChangeText={setCaseNo}
                  placeholder="e.g. 10421"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="number-pad"
                  style={[styles.input, mode === 'edit' && styles.disabledInput]}
                />
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.label}>
                  Year <Text style={styles.req}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[styles.selectField, mode === 'edit' && styles.disabledInput]}
                  onPress={() => mode === 'create' && setYearPickerOpen(true)}
                >
                  <Text style={styles.selectText}>{year}</Text>
                  <Ionicons
                    name="chevron-down"
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.label}>Label / Matter Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Service Promotion Writ"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Status</Text>
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusChip,
                  {
                    backgroundColor: statusPalette[caseStatus]?.bg || colors.surfaceAlt,
                    borderColor: statusPalette[caseStatus]?.text || colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    { color: statusPalette[caseStatus]?.text || colors.textSecondary, fontWeight: '700' },
                  ]}
                >
                  {caseStatus}
                </Text>
              </View>
            </View>
            
            {/* Status Raw display if it differs from simple status */}
            {initialCase?.statusRaw && initialCase?.statusRaw !== caseStatus && (
               <View>
                 <Text style={styles.label}>Original Status Detail</Text>
                 <Text style={{ fontSize: 13, color: colors.textMuted }}>
                   {initialCase.statusRaw}
                 </Text>
               </View>
            )}

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Next Hearing (YYYY-MM-DD)</Text>
                <TextInput
                  value={nextHearingDate}
                  onChangeText={setNextHearingDate}
                  placeholder="2026-12-28"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
              <View style={styles.colSmall}>
                <Text style={styles.label}>Court Room</Text>
                <TextInput
                  value={courtRoom}
                  onChangeText={setCourtRoom}
                  placeholder="CR-12"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Diary No</Text>
                <TextInput
                  value={diaryNo}
                  onChangeText={setDiaryNo}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>CNR No</Text>
                <TextInput
                  value={cnrNo}
                  onChangeText={setCnrNo}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Reg. Date</Text>
                <TextInput
                  value={registrationDate}
                  onChangeText={setRegistrationDate}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Category</Text>
                <TextInput
                  value={category}
                  onChangeText={setCategory}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>District</Text>
            <TextInput
              value={district}
              onChangeText={setDistrict}
              style={styles.input}
            />

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Respondent Advocate</Text>
                <TextInput
                  value={respondentAdvocate}
                  onChangeText={setRespondentAdvocate}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>List Type</Text>
                <TextInput
                  value={listType}
                  onChangeText={setListType}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Final Order Date</Text>
            <TextInput
              value={finalOrderUploadedOn}
              onChangeText={setFinalOrderUploadedOn}
              style={styles.input}
            />

            <View style={styles.twoCol}>
              <View style={styles.colSmall}>
                <Text style={styles.label}>Court Room</Text>
                <TextInput
                  value={courtRoom}
                  onChangeText={setCourtRoom}
                  placeholder="CR-12"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <Text style={styles.label}>Petitioner</Text>
                <TextInput
                  value={petitioner}
                  onChangeText={setPetitioner}
                  placeholder="Petitioner name"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View style={styles.col}>
                <Text style={styles.label}>Respondent</Text>
                <TextInput
                  value={respondent}
                  onChangeText={setRespondent}
                  placeholder="State / Respondent"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.label}>Advocate</Text>
            <TextInput
              value={advocate}
              onChangeText={setAdvocate}
              placeholder="Counsel name"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Notes / Order Summary</Text>
            <View style={styles.addNoteRow}>
              <TextInput
                value={newNote}
                onChangeText={setNewNote}
                placeholder="Add new note..."
                placeholderTextColor={colors.textMuted}
                style={[styles.input, styles.noteInput]}
              />
              <TouchableOpacity style={styles.addNoteBtn} onPress={addNote}>
                <Ionicons name="add" size={20} color={colors.white} />
              </TouchableOpacity>
            </View>

            <View style={styles.notesList}>
              {notes
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((note) => (
                  <View key={note.id} style={styles.noteItem}>
                    <View style={styles.noteBody}>
                      <Text style={styles.noteDate}>
                        {new Date(note.createdAt).toLocaleDateString()}
                      </Text>
                      <Text style={styles.noteText}>{note.text}</Text>
                    </View>
                    <TouchableOpacity onPress={() => deleteNote(note.id)}>
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                ))}
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit}>
                <Ionicons name="bookmark" size={17} color={colors.white} />
                <Text style={styles.saveBtnText}>
                  {mode === 'create' ? 'Save Case' : 'Update Case'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <PickerModal
        visible={typePickerOpen}
        title="Select Case Type"
        placeholder="Search e.g. CWP, CRM-M, RSA..."
        selectedValue={caseType}
        allowCustom
        items={PHHC_CASE_TYPES.map((t) => ({
          value: t.code,
          label: t.code,
          subtitle: t.name,
          badge: t.category,
        }))}
        onSelect={setCaseType}
        onClose={() => setTypePickerOpen(false)}
      />

      <PickerModal
        visible={yearPickerOpen}
        title="Select Year"
        placeholder="Search year e.g. 2024"
        selectedValue={year}
        items={PHHC_YEARS.map((y) => ({ value: y, label: y }))}
        onSelect={setYear}
        onClose={() => setYearPickerOpen(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 37, 69, 0.45)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '90%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  closeBtn: {
    padding: 4,
  },
  formContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl + 12,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  req: {
    color: colors.danger,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    minHeight: 78,
    paddingTop: 10,
  },
  selectField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  selectText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  col: {
    flex: 1,
  },
  colSmall: {
    flex: 0.72,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  statusChipText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  addNoteRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 4,
  },
  noteInput: {
    flex: 1,
  },
  addNoteBtn: {
    width: 44,
    borderRadius: radius.md,
    backgroundColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesList: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  noteBody: {
    flex: 1,
  },
  noteDate: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginBottom: 2,
  },
  noteText: {
    fontSize: 14,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  cancelBtn: {
    flex: 0.75,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  saveBtn: {
    flex: 1.4,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.blue,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  disabledInput: {
    backgroundColor: colors.surface,
    opacity: 0.7,
  },
});


