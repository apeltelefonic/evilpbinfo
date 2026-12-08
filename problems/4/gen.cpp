#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*2027);
 if(t==1){puts("5\n666 120 7 1000 0");return 0;}
 int n = t<4?20:100000; printf("%d\n",n);
 for(int i=0;i<n;i++){ long long x = r()%1000000001LL; if(r()%5==0) x=(r()%10000)*1000; if(t>=9 && i==0) x=1000000000; if(t==10&&i==1) x=999999999;
   printf("%lld%c",x,i+1==n?'\n':' '); } }
