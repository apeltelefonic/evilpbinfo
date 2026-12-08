#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*137);
 if(t==1){puts("5\n6 66 666 666 66");return 0;}
 if(t==2){puts("1\n-666");return 0;}
 if(t==3){puts("4\n7 7 7 7");return 0;}
 int n = t<6?50:100000; long long L=1000000000LL; printf("%d\n",n);
 for(int i=0;i<n;i++){ long long x=(long long)(r()%(2*L+1))-L;
   if(t==4||t==8) x = -(long long)(r()%L)-1;          // toate negative
   if(t==9) x = (i==n/2) ? 5 : 1000000000;              // max repetat, al doilea rar
   if(t==10) x = (i%2) ? -1000000000 : 1000000000;
   printf("%lld%c",x,i+1==n?'\n':' '); } }
