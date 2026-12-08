#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*139);
 if(t==1){puts("3\n666\n7\n0");return 0;}
 int T = t<4?20:10000; printf("%d\n",T);
 for(int i=0;i<T;i++){ unsigned long long n = r()%1000000000000000001ULL;
   if(t<4) n = r()%100000; if(t>=8 && i<3) n = 999999999999999999ULL; if(t==10 && i==3) n=1000000000000000000ULL;
   printf("%llu\n",n); } }
