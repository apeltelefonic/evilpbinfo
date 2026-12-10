#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*499);
if(t==1){puts("6\n2 1 5 6 2 3");return 0;}
if(t==2){puts("1\n0");return 0;}
if(t==3){puts("3\n7 7 7");return 0;}
int n=t<5?30:1000000;printf("%d\n",n);
for(int i=0;i<n;i++){long long h;if(t==5)h=1000000000;else if(t==6)h=i;else if(t==7)h=n-i;else if(t==8)h=r()%10;else h=r()%1000000001;printf("%lld ",h);}puts("");}
