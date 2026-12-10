#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*967);
if(t==1){puts("4\n0 0\n2 2\n3 10\n5 2");return 0;}
if(t==2){puts("1\n5 5");return 0;}
if(t==3){puts("3\n1 1\n1 1\n1 1");return 0;}
int n=t<5?10:2000;long long L=t<5?20:t==5?100:1000000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long x=(long long)(r()%(2*L+1))-L,y=(long long)(r()%(2*L+1))-L;if(t==6){y=0;}if(t==7){x=i%2?-L:L;}printf("%lld %lld\n",x,y);}}
