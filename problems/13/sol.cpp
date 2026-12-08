#include <cstdio>
int main(){ int T; scanf("%d",&T); for(int i=0;i<T;i++){ long long y; scanf("%lld",&y); bool b=(y%4==0&&y%100!=0)||y%400==0; printf("%d%c", b?366:365, i+1==T?'\n':' '); } }
