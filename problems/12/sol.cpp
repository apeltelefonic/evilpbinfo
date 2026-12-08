#include <cstdio>
int main(){ int T; scanf("%d",&T); while(T--){ long long a,b,c; scanf("%lld %lld %lld",&a,&b,&c);
 if(a+b<=c||a+c<=b||b+c<=a) puts("IMPOSIBIL"); else if(a==b&&b==c) puts("ECHILATERAL"); else if(a==b||b==c||a==c) puts("ISOSCEL"); else puts("OARECARE"); } }
