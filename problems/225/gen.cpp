#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*479);
if(t==1){puts("7\npush 3\npush 7\ntop\npop\ntop\npop\ntop");return 0;}
if(t==2){puts("2\npop\ntop");return 0;}
int n=t<5?30:200000;printf("%d\n",n-1);
for(int i=0;i<n-2;i++){int k=r()%(t==6?5:3);if(k==0||k>=3)printf("push %lld\n",(long long)(r()%2000000001)-1000000000);else if(k==1)puts(t==7?"top":"pop");else puts("top");}puts("top");}
