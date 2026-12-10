#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*4243);
if(t==1){puts("0 0 5\n3 4");return 0;}
if(t==2){puts("-1000000000 -1000000000 1000000000\n1000000000 1000000000");return 0;}
if(t==3){puts("999999999 0 999999999\n0 0");return 0;}
long long a=(long long)(r()%2000001)-1000000,b=(long long)(r()%2000001)-1000000;
long long k=r()%1000+1,p,q,R;
if(t<=6){long long tr[3][3]={{3,4,5},{5,12,13},{8,15,17}};int i=t-4;p=tr[i][0]*k;q=tr[i][1]*k;R=tr[i][2]*k;if(t==5)q=-q;if(t==6)p=-p;printf("%lld %lld %lld\n%lld %lld\n",a,b,R,a+p,b+q);return 0;}
R=r()%1000000000+1;long long x=a+(long long)(r()%(2*R+1))-R,y=b+(long long)(r()%(2*R+1))-R;
if(t==10){x=a+R;y=b+1;}
x=max(-1000000000LL,min(1000000000LL,x));y=max(-1000000000LL,min(1000000000LL,y));
printf("%lld %lld %lld\n%lld %lld\n",a,b,R,x,y);}
