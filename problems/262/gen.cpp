#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*727);
if(t==1){puts("4\n2 2\n1 3\n3 4\n2 5");return 0;}
if(t==2){puts("1\n5 4");return 0;}
if(t==3){puts("3\n1 1\n1 1\n1 1");return 0;}
int n=t<5?10:200000;printf("%d\n",n);
for(int i=0;i<n;i++){long long d,e;if(t==5){d=1;e=r()%n+1;}else if(t==6){d=r()%1000+1;e=r()%100000000+1;}else if(t==7){d=1000000000;e=1000000000;}else{d=r()%(t==8?100:100000)+1;e=r()%(t<5?30:1000000000)+1;}printf("%lld %lld\n",d,e);}}
