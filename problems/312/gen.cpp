#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937_64 r(t*1063);
if(t==1){puts("6\n0 0\n4 0\n4 4\n0 4\n2 2\n2 0");return 0;}
if(t==2){puts("3\n5 5\n5 5\n5 5");return 0;}
if(t==3){puts("4\n0 0\n1 1\n2 2\n3 3");return 0;}
int n=t<6?20:100000;long long L=t<6?10:1000000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x,y;if(t==6){double a=2*3.14159265358979323846*i/n;x=llround(1e9*cos(a));y=llround(1e9*sin(a));}else if(t==7){x=(long long)(r()%(2*L+1))-L;y=x;}else if(t==8){x=(i%2?-L:L);y=(long long)(r()%(2*L+1))-L;}else{x=(long long)(r()%(2*L+1))-L;y=(long long)(r()%(2*L+1))-L;}if(t==9&&i<4){x=i%2?L:-L;y=i/2?L:-L;}printf("%lld %lld\n",x,y);}}
