import { z } from 'zod';

export const BUSINESS_CATEGORIES = [
  '음식점',
  '카페',
  '뷰티/미용',
  '헬스/피트니스',
  '레저/액티비티',
  '기타',
] as const;

export const advertiserProfileSchema = z.object({
  business_name: z.string().min(1, '업체명을 입력해주세요').max(255, '업체명은 255자 이하여야 합니다'),
  location: z.string().min(1, '위치를 입력해주세요'),
  category: z.enum(BUSINESS_CATEGORIES, {
    required_error: '카테고리를 선택해주세요',
  }),
  business_registration_number: z.string()
    .min(10, '사업자등록번호는 10자리여야 합니다')
    .max(10, '사업자등록번호는 10자리여야 합니다')
    .regex(/^\d{10}$/, '숫자 10자리를 입력해주세요'),
  phone: z.string()
    .min(1, '업장 전화번호를 입력해주세요')
    .regex(/^(0\d{1,2})-?(\d{3,4})-?(\d{4})$/, '올바른 전화번호를 입력해주세요 (예: 02-1234-5678)'),
  representative_name: z.string().min(1, '대표자명을 입력해주세요').max(100, '대표자명은 100자 이하여야 합니다'),
  birth_date: z.string()
    .min(1, '생년월일을 입력해주세요')
    .refine((date) => {
      const birthDate = new Date(date);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 19;
    }, {
      message: '만 19세 이상만 가입 가능합니다',
    }),
});

export type AdvertiserProfileInput = z.infer<typeof advertiserProfileSchema>;
