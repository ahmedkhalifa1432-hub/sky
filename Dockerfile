FROM nginx:1.27-alpine
# الملفات الثابتة بس (مفيش Node في الإنتاج)
COPY login.html app.html firebase-config.js auth-validate.js calc.js contract-form.js schedule-edit.js installments.js contract-summary.js contract-edit.js nav.js /usr/share/nginx/html/
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/sky.conf
EXPOSE 8080
