#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*107);
 if(t==1){puts("4\n6 6 6\n3 4 5\n1 2 3\n5 5 8");return 0;}
 int T = t<4?20:1000; long long L = t<4?10:(t<7?1000000:1000000000LL);
 printf("%d\n",T);
 for(int i=0;i<T;i++){ long long a=r()%L+1,b=r()%L+1,cc=r()%L+1; int k=r()%6;
   if(k==0){b=a;cc=a;} else if(k==1){b=a;} else if(k==2){cc=a+b;} // degenerat
   if(t>=8 && r()%3==0){a=1000000000;b=1000000000;cc=r()%1000000000+1;}
   if(t==10 && i<5){a=b=cc=1000000000;}
   printf("%lld %lld %lld\n",a,b,cc); } }
