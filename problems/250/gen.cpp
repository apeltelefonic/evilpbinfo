#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*643);
if(t==1){puts("4 1\n2");return 0;}
if(t==2){puts("1 0\n");return 0;}
if(t==3){puts("5 3\n1 2 3");return 0;}
int n=t<5?20:1000000;vector<int>b;int pct=t<5?20:t==5?0:t==6?1:t==7?60:t==8?10:t==9?30:45;
int run=0;for(int i=1;i<n;i++){if((int)(r()%100)<pct&&run<2){b.push_back(i);run++;}else run=0;}
if(t==10&&n>4){b.push_back(n-1);b.push_back(n-2);b.push_back(n-3);sort(b.begin(),b.end());b.erase(unique(b.begin(),b.end()),b.end());}
shuffle(b.begin(),b.end(),r);printf("%d %d\n",n,(int)b.size());for(int x:b)printf("%d ",x);puts("");}
