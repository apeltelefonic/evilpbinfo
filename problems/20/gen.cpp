#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*149);
 if(t==1){puts("2\n6 4\n666 999");return 0;}
 int T = t<4?20:1000; printf("%d\n",T);
 for(int i=0;i<T;i++){
   unsigned long long LIM = t<4?1000ULL:(t<6?2000000000ULL:1000000000000000000ULL);
   unsigned long long gg = r()%1000+1, x = r()%1000000+1, y = r()%1000000+1;
   if(t>=6){ gg = r()%1000000+1; x = r()%(LIM/gg/1000000+1)+1; y = r()%1000000+1; }
   unsigned long long a=gg*x, b=gg*y;
   if(t<6){ a=r()%LIM+1; b=r()%LIM+1; }
   if(a>LIM) a=LIM; if(b>LIM) b=LIM;
   // garanteaza lcm <= 1e18
   while(true){ unsigned long long p=a,q=b; while(q){ unsigned long long rr=p%q; p=q; q=rr; } long double l=(long double)(a/p)*b; if(l<=1e18L) break; b/=2; if(b==0) b=1; }
   if(t==10 && i==0){ a=1000000000000000000ULL; b=1000000000000000000ULL; }
   if(t==10 && i==1){ a=999999999999999999ULL; b=333333333333333333ULL; }
   printf("%llu %llu\n",a,b); } }
