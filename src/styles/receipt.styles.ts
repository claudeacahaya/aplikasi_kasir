import { StyleSheet } from 'react-native';

import { BrandColors } from '@/constants/theme';

export const receiptStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.background,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 56,
    paddingBottom: 36,
  },
  paperCard: {
    backgroundColor: BrandColors.surface,
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderWidth: 1,
    borderColor: BrandColors.line,
  },
  storeTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: BrandColors.text,
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 4,
  },
  dashedDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    borderStyle: 'dashed',
    marginVertical: 14,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 12,
  },
  metaLabel: {
    fontSize: 12,
    color: BrandColors.muted,
  },
  metaValue: {
    fontSize: 12,
    color: BrandColors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  itemBlock: {
    marginBottom: 10,
  },
  itemName: {
    fontSize: 13,
    color: BrandColors.text,
    marginBottom: 2,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  itemQtyPrice: {
    fontSize: 12,
    color: BrandColors.muted,
    flex: 1,
  },
  itemSubtotal: {
    fontSize: 12,
    color: BrandColors.text,
    textAlign: 'right',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: BrandColors.text,
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '700',
    color: BrandColors.text,
  },
  payDetailLabel: {
    fontSize: 12,
    color: BrandColors.muted,
  },
  payDetailValue: {
    fontSize: 12,
    color: BrandColors.text,
  },
  changeValue: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.text,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: BrandColors.muted,
  },
  actionGroup: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  shareBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BrandColors.line,
    backgroundColor: BrandColors.surface,
  },
  shareBtnText: {
    color: BrandColors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  doneBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: BrandColors.primary,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
  },
});