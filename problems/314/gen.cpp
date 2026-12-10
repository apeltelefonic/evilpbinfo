#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1087);
if(t==1){puts("3\n10 30 5 60");return 0;}
if(t==2){puts("1\n5 7");return 0;}
int n=t<5?8:300;printf("%d\n",n);for(int i=0;i<=n;i++)printf("%d ",t==5?1000:t==6?(i%2?1:1000):t==7?i+1:(int)(r()%1000)+1);puts("");}
