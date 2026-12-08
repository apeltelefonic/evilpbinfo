#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*999);
 if(t==1){puts("4\n666 999 333 1332");return 0;}
 int n = t<4?10:100000; printf("%d\n",n);
 long long g = (t%3==0)?1:(r()%100000+1); if(t==10) g=999999937;
 for(int i=0;i<n;i++){ long long x = g*(r()%(1000000000LL/g)+1); printf("%lld%c",x,i+1==n?'\n':' '); } }
