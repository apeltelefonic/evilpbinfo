#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*461);
if(t==1){puts("3\n1 2\n-3 0\n2 2");return 0;}
if(t==2){puts("1\n0 0");return 0;}
if(t==3){puts("4\n3 4\n-4 3\n5 0\n0 -5");return 0;}
int n=t<6?20:100000;printf("%d\n",n);long long L=t<6?100:1000000000;
for(int i=0;i<n;i++){long long x=(long long)(r()%(2*L+1))-L,y=(long long)(r()%(2*L+1))-L;if(t==9&&i%7==0){x=-1000000000;y=1000000000;}printf("%lld %lld\n",x,y);}}
